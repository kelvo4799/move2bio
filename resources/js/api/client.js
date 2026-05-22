export class ApiError extends Error {
    constructor(message, status, errors = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

const API_BASE = '/api/v1';

async function request(endpoint, options = {}) {
    const token = localStorage.getItem('move2bio_token');
    
    const headers = {
        'Accept': 'application/json',
        ...options.headers,
    };

    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers,
    };

    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
    
    let response;
    try {
        response = await fetch(url, config);
    } catch (e) {
        throw new ApiError('Network connection error. Please try again.', 0);
    }

    let result = null;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
        try {
            result = await response.json();
        } catch (e) {
            // JSON parsing failed
        }
    }

    if (!response.ok) {
        const message = result?.message || `Request failed with status ${response.status}`;
        
        if (response.status === 401) {
            localStorage.removeItem('move2bio_token');
            localStorage.removeItem('move2bio_user');
            // Redirect using window.location.href to fully clear React state
            window.location.href = '/login';
            throw new ApiError('Session expired. Please log in again.', 401);
        }

        if (response.status === 422) {
            throw new ApiError(message, 422, result?.errors || {});
        }

        if (response.status === 403) {
            throw new ApiError('You do not have access to this resource.', 403);
        }

        if (response.status === 404) {
            throw new ApiError('The requested resource was not found.', 404);
        }

        throw new ApiError(message, response.status, result?.errors);
    }

    // Envelope parsing: successful response envelope structure { message: "OK", data: {} }
    // If it doesn't match the envelope, return the full result
    if (result && typeof result === 'object' && 'data' in result) {
        return result.data;
    }
    
    return result;
}

export const client = {
    get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
    post: (endpoint, body, options) => request(endpoint, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined }),
    put: (endpoint, body, options) => request(endpoint, { ...options, method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
    patch: (endpoint, body, options) => request(endpoint, { ...options, method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
    delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' }),
};
