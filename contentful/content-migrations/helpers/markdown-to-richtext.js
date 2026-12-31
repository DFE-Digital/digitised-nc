/**
 * Minimal Markdown -> Contentful rich text document converter.
 * Supports headings, paragraphs, ordered/unordered lists (flat), blockquotes, horizontal rules,
 * and inline bold, italic, code and links. Anything else is kept as plain text.
 */

const inlinePatterns = [
    { type: 'link', regex: /\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/ },
    { type: 'bold', regex: /\*\*(.+?)\*\*|__(.+?)__/ },
    { type: 'code', regex: /`([^`]+)`/ },
    { type: 'italic', regex: /\*(.+?)\*|(?<!\w)_(.+?)_(?!\w)/ },
];

const textNode = (value, marks) => ({ nodeType: 'text', value, marks: marks.map((type) => ({ type })), data: {} });

const parseInline = (text, marks = []) => {
    const nodes = [];
    let remaining = text;

    while (remaining.length > 0) {
        let best = null;
        for (const { type, regex } of inlinePatterns) {
            const match = regex.exec(remaining);
            if (match && (!best || match.index < best.match.index)) {
                best = { type, match };
            }
        }

        if (!best) {
            nodes.push(textNode(remaining, marks));
            break;
        }

        const { type, match } = best;
        if (match.index > 0) {
            nodes.push(textNode(remaining.slice(0, match.index), marks));
        }

        if (type === 'link') {
            nodes.push({
                nodeType: 'hyperlink',
                data: { uri: match[2] },
                content: parseInline(match[1], marks).filter((n) => n.nodeType === 'text'),
            });
        } else if (type === 'code') {
            nodes.push(textNode(match[1], [...marks, 'code']));
        } else {
            nodes.push(...parseInline(match[1] ?? match[2], [...marks, type]));
        }

        remaining = remaining.slice(match.index + match[0].length);
    }

    return nodes;
};

const paragraph = (text) => ({
    nodeType: 'paragraph',
    data: {},
    content: parseInline(text.trim()),
});

const headingRegex = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const bulletRegex = /^\s*[-*+]\s+(.*)$/;
const orderedRegex = /^\s*\d+[.)]\s+(.*)$/;
const quoteRegex = /^\s*>\s?(.*)$/;
const ruleRegex = /^\s*([-*_])(\s*\1){2,}\s*$/;

/**
 * @param {string} markdown
 * @returns {object|undefined} A rich text document, or undefined if there is no content.
 */
const markdownToRichText = (markdown) => {
    if (typeof markdown !== 'string' || !markdown.trim()) {
        return undefined;
    }

    const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
    const content = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        if (!line.trim()) {
            i++;
            continue;
        }

        let match;
        if (ruleRegex.test(line)) {
            content.push({ nodeType: 'hr', data: {}, content: [] });
            i++;
        } else if ((match = headingRegex.exec(line))) {
            content.push({
                nodeType: `heading-${match[1].length}`,
                data: {},
                content: parseInline(match[2]),
            });
            i++;
        } else if (bulletRegex.test(line) || orderedRegex.test(line)) {
            const regex = bulletRegex.test(line) ? bulletRegex : orderedRegex;
            const items = [];
            while (i < lines.length && (match = regex.exec(lines[i]))) {
                items.push({ nodeType: 'list-item', data: {}, content: [paragraph(match[1])] });
                i++;
            }
            content.push({
                nodeType: regex === bulletRegex ? 'unordered-list' : 'ordered-list',
                data: {},
                content: items,
            });
        } else if (quoteRegex.test(line)) {
            const quoted = [];
            while (i < lines.length && (match = quoteRegex.exec(lines[i]))) {
                quoted.push(match[1]);
                i++;
            }
            const paragraphs = quoted
                .join('\n')
                .split(/\n\s*\n/)
                .filter((p) => p.trim())
                .map((p) => paragraph(p.replace(/\n/g, ' ')));
            content.push({ nodeType: 'blockquote', data: {}, content: paragraphs });
        } else {
            // The source text uses single line breaks to separate paragraphs
            content.push(paragraph(line));
            i++;
        }
    }

    return content.length ? { nodeType: 'document', data: {}, content } : undefined;
};

module.exports = { markdownToRichText };
