let context: CanvasRenderingContext2D | null | undefined;

/**
 * The SEO title's width in pixels as Google's results render it (Arial 20px), which is what Yoast's
 * title width check expects. Undefined outside a browser or without a canvas.
 */
export const measureTitleWidth = (title: string): number | undefined => {
    if (typeof document === 'undefined') {
        return undefined;
    }

    context ??= document.createElement('canvas').getContext('2d');
    if (!context) {
        return undefined;
    }

    context.font = '20px Arial';
    return Math.round(context.measureText(title).width);
};
