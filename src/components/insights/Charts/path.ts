// src/components/insights/Charts/path.ts
export type XY = [number, number];

export function smoothPath(points: XY[]) {
    if (!points.length) return "";
    const slopes = points.slice(1).map((point, i) => (point[1] - points[i][1]) / (point[0] - points[i][0]));
    const tangents = points.map((_, i) => {
        const before = slopes[i - 1];
        const after = slopes[i];
        if (before === undefined) return after ?? 0;
        if (after === undefined) return before;
        return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
    });
    return points.slice(1).reduce((path, [x, y], i) => {
        const [px, py] = points[i];
        const third = (x - px) / 3;
        return `${path} C${px + third},${py + tangents[i] * third} ${x - third},${y - tangents[i + 1] * third} ${x},${y}`;
    }, `M${points[0][0]},${points[0][1]}`);
}