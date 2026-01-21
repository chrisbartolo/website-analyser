export function validateUrl(value) {
    try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol)) {
            throw new Error(`Invalid protocol: ${url.protocol}. Use http or https.`);
        }
        return url.href; // Return normalized URL
    }
    catch (error) {
        if (error instanceof TypeError) {
            throw new Error(`Invalid URL: "${value}". Please provide a valid URL (e.g., https://example.com)`);
        }
        throw error;
    }
}
//# sourceMappingURL=validators.js.map