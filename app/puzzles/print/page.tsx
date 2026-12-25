import type { Metadata } from "next";
import { headers } from "next/headers";
import { generateSEOMetadata } from "@/components/SEO";
import PrintPacksClient from "@/components/puzzles/PrintPacksClient";

export async function generateMetadata(): Promise<Metadata> {
    const h = await headers();
    const locale = h.get("x-locale") || "en";
    return generateSEOMetadata({
        title: "Printable Logic Puzzles with Answers — A4 & Letter | Reflextry",
        description:
            "Generate ad-free printable daily logic puzzles in A4 or US Letter format with verified unique solutions and a separate answer key page.",
        keywords: [
            "printable logic puzzles",
            "printable sudoku a4 letter",
            "printable nonogram pack",
            "printable kakuro puzzles",
            "printable word search with answers",
        ],
        url: "/puzzles/print",
        type: "website",
        locale,
    });
}

export default function PrintablePuzzlesPage() {
    return <PrintPacksClient />;
}
