import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Check, Copy, Mail, MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

export interface SalesTemplate {
    id: number;
    industry: string;
    channel: string;
    content: string;
}

const ALL = 'Todos';

function FilterGroup({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </span>
            <div className="flex flex-wrap gap-2">
                {[ALL, ...options].map((option) => (
                    <button
                        key={option}
                        type="button"
                        onClick={() => onChange(option)}
                        className={cn(
                            'rounded-full border px-3 py-1 text-sm transition-colors',
                            value === option
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-background text-foreground hover:bg-accent',
                        )}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );
}

function ChannelIcon({ channel }: { channel: string }) {
    const Icon = channel.toLowerCase() === 'email' ? Mail : MessageCircle;

    return <Icon className="size-3.5" />;
}

export default function SalesTemplatesList({
    templates,
}: {
    templates: SalesTemplate[];
}) {
    const [industry, setIndustry] = useState(ALL);
    const [channel, setChannel] = useState(ALL);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    const industries = useMemo(
        () => [...new Set(templates.map((t) => t.industry))],
        [templates],
    );
    const channels = useMemo(
        () => [...new Set(templates.map((t) => t.channel))],
        [templates],
    );

    const filtered = templates.filter(
        (t) =>
            (industry === ALL || t.industry === industry) &&
            (channel === ALL || t.channel === channel),
    );

    const copy = async (template: SalesTemplate) => {
        try {
            await navigator.clipboard.writeText(template.content);
        } catch {
            return;
        }

        setCopiedId(template.id);
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
                <FilterGroup
                    label="Rubro"
                    options={industries}
                    value={industry}
                    onChange={setIndustry}
                />
                <FilterGroup
                    label="Canal"
                    options={channels}
                    value={channel}
                    onChange={setChannel}
                />
            </div>

            {filtered.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                    No hay plantillas para estos filtros.
                </p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {filtered.map((template) => {
                        const copied = copiedId === template.id;

                        return (
                            <Card key={template.id} className="gap-4">
                                <CardHeader className="flex flex-row flex-wrap items-center gap-2">
                                    <Badge variant="secondary">
                                        {template.industry}
                                    </Badge>
                                    <Badge variant="outline" className="gap-1">
                                        <ChannelIcon
                                            channel={template.channel}
                                        />
                                        {template.channel}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="flex-1">
                                    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                                        {template.content}
                                    </p>
                                </CardContent>
                                <CardFooter className="justify-end">
                                    <Button
                                        onClick={() => copy(template)}
                                        variant={
                                            copied ? 'secondary' : 'default'
                                        }
                                        className={cn(
                                            copied &&
                                                'text-green-600 dark:text-green-400',
                                        )}
                                    >
                                        {copied ? <Check /> : <Copy />}
                                        {copied ? '¡Copiado!' : 'Copiar'}
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
