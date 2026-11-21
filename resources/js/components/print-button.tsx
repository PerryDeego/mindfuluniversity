import { Printer } from 'lucide-react';

interface PrintButtonProps {
    label?: string;
    className?: string;
}

export default function PrintButton({
    label = 'Print',
    className = 'inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-muted',
}: PrintButtonProps) {
    return (
        <button
            type="button"
            onClick={() => window.print()}
            className={`${className} print-hidden`}
        >
            <Printer className="size-4" />
            {label}
        </button>
    );
}
