import { createRng, getLevelSeed, shuffleWithRng } from "@/lib/puzzles/core";

export interface HashiIsland {
    id: number;
    r: number;
    c: number;
    degree: number;
}

export interface HashiCandidateEdge {
    key: string;
    a: number; // smaller island id
    b: number; // larger island id
    orientation: "h" | "v";
}

export interface HashiPuzzle {
    size: number;
    islands: HashiIsland[];
    candidateEdges: HashiCandidateEdge[];
    solution: Record<string, 0 | 1 | 2>;
}

export function edgeKey(a: number, b: number): string {
    return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function edgesCross(
    e1: HashiCandidateEdge,
    e2: HashiCandidateEdge,
    islands: HashiIsland[]
): boolean {
    if (e1.orientation === e2.orientation) return false;
    const h = e1.orientation === "h" ? e1 : e2;
    const v = e1.orientation === "v" ? e1 : e2;
    const hA = islands[h.a];
    const hB = islands[h.b];
    const vA = islands[v.a];
    const vB = islands[v.b];

    const hRow = hA.r;
    const hMinC = Math.min(hA.c, hB.c);
    const hMaxC = Math.max(hA.c, hB.c);

    const vCol = vA.c;
    const vMinR = Math.min(vA.r, vB.r);
    const vMaxR = Math.max(vA.r, vB.r);

    return vCol > hMinC && vCol < hMaxC && hRow > vMinR && hRow < vMaxR;
}

export function findCandidateEdges(islands: HashiIsland[]): HashiCandidateEdge[] {
    const edges: HashiCandidateEdge[] = [];
    for (let i = 0; i < islands.length; i++) {
        const src = islands[i];
        // Find closest right neighbor
        let rightIdx = -1;
        let minRightDc = Infinity;
        // Find closest down neighbor
        let downIdx = -1;
        let minDownDr = Infinity;

        for (let j = 0; j < islands.length; j++) {
            if (i === j) continue;
            const dst = islands[j];
            if (dst.r === src.r && dst.c > src.c && dst.c - src.c < minRightDc) {
                minRightDc = dst.c - src.c;
                rightIdx = j;
            }
            if (dst.c === src.c && dst.r > src.r && dst.r - src.r < minDownDr) {
                minDownDr = dst.r - src.r;
                downIdx = j;
            }
        }

        if (rightIdx !== -1) {
            const a = Math.min(src.id, islands[rightIdx].id);
            const b = Math.max(src.id, islands[rightIdx].id);
            edges.push({ key: edgeKey(a, b), a, b, orientation: "h" });
        }
        if (downIdx !== -1) {
            const a = Math.min(src.id, islands[downIdx].id);
            const b = Math.max(src.id, islands[downIdx].id);
            edges.push({ key: edgeKey(a, b), a, b, orientation: "v" });
        }
    }
    return edges;
}

export function isHashiConnected(
    islands: HashiIsland[],
    edges: Record<string, 0 | 1 | 2>,
    candidateEdges: HashiCandidateEdge[]
): boolean {
    if (islands.length === 0) return false;
    const adj = new Map<number, number[]>();
    for (const isl of islands) adj.set(isl.id, []);
    for (const ce of candidateEdges) {
        if ((edges[ce.key] ?? 0) > 0) {
            adj.get(ce.a)?.push(ce.b);
            adj.get(ce.b)?.push(ce.a);
        }
    }

    const visited = new Set<number>([islands[0].id]);
    const queue = [islands[0].id];
    while (queue.length > 0) {
        const cur = queue.shift()!;
        for (const nxt of adj.get(cur) || []) {
            if (!visited.has(nxt)) {
                visited.add(nxt);
                queue.push(nxt);
            }
        }
    }
    return visited.size === islands.length;
}

export function isHashiSolved(
    puzzle: HashiPuzzle,
    edges: Record<string, 0 | 1 | 2>
): boolean {
    // 1. Check no crossing active edges
    const activeEdges = puzzle.candidateEdges.filter((e) => (edges[e.key] ?? 0) > 0);
    for (let i = 0; i < activeEdges.length; i++) {
        for (let j = i + 1; j < activeEdges.length; j++) {
            if (edgesCross(activeEdges[i], activeEdges[j], puzzle.islands)) {
                return false;
            }
        }
    }

    // 2. Check every island degree
    const counts = new Map<number, number>();
    for (const isl of puzzle.islands) counts.set(isl.id, 0);
    for (const ce of activeEdges) {
        const w = edges[ce.key] ?? 0;
        counts.set(ce.a, (counts.get(ce.a) ?? 0) + w);
        counts.set(ce.b, (counts.get(ce.b) ?? 0) + w);
    }
    for (const isl of puzzle.islands) {
        if ((counts.get(isl.id) ?? 0) !== isl.degree) return false;
    }

    // 3. Check whole-graph connectivity
    return isHashiConnected(puzzle.islands, edges, puzzle.candidateEdges);
}

export function countHashiSolutions(
    islands: HashiIsland[],
    candidateEdges: HashiCandidateEdge[],
    limit = 2
): number {
    const crossMap = candidateEdges.map((e1, i) =>
        candidateEdges
            .map((e2, j) => (j !== i && edgesCross(e1, e2, islands) ? j : -1))
            .filter((idx) => idx !== -1)
    );

    const incident: number[][] = Array.from({ length: islands.length }, () => []);
    candidateEdges.forEach((e, idx) => {
        incident[e.a].push(idx);
        incident[e.b].push(idx);
    });

    const vals = new Array<0 | 1 | 2>(candidateEdges.length).fill(0);
    let count = 0;

    function pruneCheck(assignedUpTo: number): boolean {
        for (let i = 0; i < islands.length; i++) {
            let sum = 0;
            let remEdges = 0;
            for (const eIdx of incident[i]) {
                if (eIdx < assignedUpTo) sum += vals[eIdx];
                else remEdges++;
            }
            if (sum > islands[i].degree) return false;
            if (sum + remEdges * 2 < islands[i].degree) return false;
        }
        return true;
    }

    function dfs(idx: number) {
        if (count >= limit) return;
        if (idx === candidateEdges.length) {
            const edgeMap: Record<string, 0 | 1 | 2> = {};
            candidateEdges.forEach((ce, i) => {
                if (vals[i] > 0) edgeMap[ce.key] = vals[i];
            });
            // Check exact degrees
            for (let i = 0; i < islands.length; i++) {
                const s = incident[i].reduce((acc, eIdx) => acc + vals[eIdx], 0);
                if (s !== islands[i].degree) return;
            }
            if (isHashiConnected(islands, edgeMap, candidateEdges)) {
                count++;
            }
            return;
        }

        const hasActiveCrossing = crossMap[idx].some(
            (otherIdx) => otherIdx < idx && vals[otherIdx] > 0
        );
        const options: (0 | 1 | 2)[] = hasActiveCrossing ? [0] : [2, 1, 0];

        for (const w of options) {
            if (count >= limit) return;
            vals[idx] = w;
            if (pruneCheck(idx + 1)) {
                dfs(idx + 1);
            }
            vals[idx] = 0;
        }
    }

    dfs(0);
    return count;
}

function buildFallbackHashi(): HashiPuzzle {
    const coords: [number, number][] = [
        [0, 0],
        [0, 3],
        [0, 6],
        [3, 0],
        [3, 3],
        [3, 6],
        [6, 0],
        [6, 3],
        [6, 6],
    ];
    const baseIslands: HashiIsland[] = coords.map(([r, c], id) => ({
        id,
        r,
        c,
        degree: 0,
    }));
    const candidateEdges = findCandidateEdges(baseIslands);
    // Double bridges around top/right outer chain force unique values clearly
    const solution: Record<string, 0 | 1 | 2> = {
        "0-1": 2,
        "1-2": 2,
        "2-5": 2,
        "0-3": 1,
        "3-4": 2,
        "4-5": 1,
        "3-6": 2,
        "6-7": 2,
        "7-8": 1,
    };
    for (const ce of candidateEdges) {
        const w = solution[ce.key] ?? 0;
        baseIslands[ce.a].degree += w;
        baseIslands[ce.b].degree += w;
    }
    return { size: 7, islands: baseIslands, candidateEdges, solution };
}

export function generateHashiPuzzle(
    level: number,
    isDaily: boolean
): HashiPuzzle {
    const seed = getLevelSeed("hashi", level, isDaily);
    const rng = createRng(seed);
    const size = 7;

    for (let attempt = 0; attempt < 50; attempt++) {
        // Generate 7–9 well-spaced island coordinates (min Manhattan spacing >= 2 along axis)
        const coords: [number, number][] = [];
        const occupied = new Set<string>();
        const targetCount = 7 + (attempt % 2);

        const allSpots = shuffleWithRng(
            Array.from({ length: size * size }, (_, i) => [Math.floor(i / size), i % size] as [number, number]),
            rng
        );

        for (const [r, c] of allSpots) {
            if (coords.length >= targetCount) break;
            const tooClose = coords.some(
                ([rr, cc]) =>
                    (rr === r && Math.abs(cc - c) <= 1) ||
                    (cc === c && Math.abs(rr - r) <= 1)
            );
            if (tooClose) continue;
            coords.push([r, c]);
            occupied.add(`${r},${c}`);
        }

        if (coords.length < 6) continue;
        const baseIslands: HashiIsland[] = coords.map(([r, c], id) => ({
            id,
            r,
            c,
            degree: 0,
        }));
        const candidateEdges = findCandidateEdges(baseIslands);
        if (candidateEdges.length < baseIslands.length - 1) continue;

        // Build random non-crossing connected spanning tree + extra 1/2 bridges
        const shuffledEdges = shuffleWithRng(candidateEdges, rng);
        const sol: Record<string, 0 | 1 | 2> = {};
        const parent = baseIslands.map((_, i) => i);
        const find = (x: number): number =>
            parent[x] === x ? x : (parent[x] = find(parent[x]));

        const activeList: HashiCandidateEdge[] = [];
        for (const ce of shuffledEdges) {
            if (activeList.some((other) => edgesCross(ce, other, baseIslands))) {
                continue;
            }
            const ra = find(ce.a);
            const rb = find(ce.b);
            if (ra !== rb) {
                parent[ra] = rb;
                sol[ce.key] = rng() < 0.45 ? 2 : 1;
                activeList.push(ce);
            } else if (rng() < 0.35) {
                sol[ce.key] = rng() < 0.4 ? 2 : 1;
                activeList.push(ce);
            }
        }

        if (!isHashiConnected(baseIslands, sol, candidateEdges)) continue;

        const islands = baseIslands.map((isl) => ({ ...isl, degree: 0 }));
        for (const ce of candidateEdges) {
            const w = sol[ce.key] ?? 0;
            islands[ce.a].degree += w;
            islands[ce.b].degree += w;
        }
        if (islands.some((isl) => isl.degree === 0 || isl.degree > 8)) continue;

        if (countHashiSolutions(islands, candidateEdges, 2) === 1) {
            return { size, islands, candidateEdges, solution: sol };
        }
    }

    return buildFallbackHashi();
}
