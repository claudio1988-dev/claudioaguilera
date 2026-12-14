/**
 * Mandar una plantilla con sus imágenes en un solo paso.
 *
 * - copiarTodo: deja en el portapapeles el texto y las imágenes juntos. Al
 *   pegar en un correo (Gmail, Outlook) entran todas las imágenes con el
 *   texto. WhatsApp Web, en cambio, al pegar una imagen descarta el texto:
 *   para WhatsApp se copia por pasos con copiarImagen y luego el texto.
 * - compartirTodo: abre el menú "Compartir" del teléfono o de Windows con todas
 *   las imágenes y el texto, listo para elegir el chat de WhatsApp.
 */

const LADO_MAXIMO = 1600;

/** Achica la foto antes de subirla: WhatsApp la comprime igual y así sube rápido. */
export async function reducirImagen(archivo: File): Promise<File> {
    if (!archivo.type.startsWith('image/') || archivo.type === 'image/gif')
        return archivo;

    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(
        1,
        LADO_MAXIMO / Math.max(bitmap.width, bitmap.height),
    );
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((ok) =>
        canvas.toBlob(ok, 'image/jpeg', 0.86),
    );
    if (!blob || blob.size >= archivo.size) return archivo;

    return new File([blob], archivo.name.replace(/\.\w+$/, '') + '.jpg', {
        type: 'image/jpeg',
    });
}

async function descargar(url: string): Promise<Blob> {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`No pude leer ${url}`);

    return r.blob();
}

/** El portapapeles sólo acepta PNG. */
async function comoPng(blob: Blob): Promise<Blob> {
    if (blob.type === 'image/png') return blob;
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    bitmap.close();

    return new Promise((ok, mal) =>
        canvas.toBlob((b) => (b ? ok(b) : mal(new Error('png'))), 'image/png'),
    );
}

const escapar = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Devuelve false si el navegador sólo dejó copiar el texto. */
export async function copiarTodo(
    texto: string,
    urls: string[],
): Promise<boolean> {
    if (urls.length === 0 || typeof ClipboardItem === 'undefined') {
        await navigator.clipboard.writeText(texto);

        return urls.length === 0;
    }

    const absolutas = urls.map((u) => new URL(u, window.location.origin).href);
    const html =
        absolutas
            .map(
                (u) =>
                    `<img src="${u}" style="max-width:480px;display:block;margin:0 0 8px">`,
            )
            .join('') +
        texto
            .split('\n')
            .map((l) => `<div>${escapar(l) || '<br>'}</div>`)
            .join('');

    try {
        // Se entregan promesas: así el navegador no pierde el clic mientras baja la imagen.
        await navigator.clipboard.write([
            new ClipboardItem({
                'text/plain': new Blob([texto], { type: 'text/plain' }),
                'text/html': new Blob([html], { type: 'text/html' }),
                'image/png': descargar(urls[0]).then(comoPng),
            }),
        ]);

        return true;
    } catch {
        await navigator.clipboard.writeText(texto);

        return false;
    }
}

/** Una sola imagen, para pegarla en WhatsApp Web (que no acepta texto e imagen en el mismo pegado). */
export async function copiarImagen(url: string): Promise<void> {
    await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': descargar(url).then(comoPng) }),
    ]);
}

export function puedeCompartirImagenes(): boolean {
    try {
        return (
            typeof navigator.canShare === 'function' &&
            navigator.canShare({
                files: [new File([''], 'x.jpg', { type: 'image/jpeg' })],
            })
        );
    } catch {
        return false;
    }
}

/** Devuelve false si la persona cerró el menú sin compartir. */
export async function compartirTodo(
    texto: string,
    urls: string[],
): Promise<boolean> {
    const archivos = await Promise.all(
        urls.map(async (u, i) => {
            const blob = await descargar(u);
            const ext =
                blob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';

            return new File([blob], `imagen-${i + 1}.${ext}`, {
                type: blob.type,
            });
        }),
    );

    try {
        await navigator.share({ files: archivos, text: texto });

        return true;
    } catch {
        return false;
    }
}
