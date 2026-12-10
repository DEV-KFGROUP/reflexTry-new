import dynamic from "next/dynamic";
import { ToolContentServer } from "./ToolContentServer";
import { ToolContentProps } from "./ToolContentBase";

export type { ContentSection, StepSection, ToolContentProps } from "./ToolContentBase";

const ToolContentClient = dynamic(
    () => import("./ToolContentBase").then((mod) => mod.ToolContent),
    { ssr: true }
);

export function ToolContent(props: ToolContentProps) {
    // Translated instructions already cover the rules; omit English-only duplicate extras.
    const content = props.locale && props.locale !== "en"
        ? { ...props, benefits: [], howToPlay: [] }
        : props;
    return (
        <>
            <ToolContentServer {...content} />
            <ToolContentClient {...content} />
        </>
    );
}
