class APIError extends Error {
    code: string;
    constructor(code: string, message: string) {
        super("");
        this.name = "APIError";
        this.code = code ?? undefined;
        this.message = message;
    }
}

export async function handleApiResponse(response: Response) {
    const parsed = await response.json();

    const { status } = response;
    if (status >= 200 && status < 300) {
        return parsed;
    }

    return Promise.reject(new APIError(parsed?.code, parsed?.error));
}
