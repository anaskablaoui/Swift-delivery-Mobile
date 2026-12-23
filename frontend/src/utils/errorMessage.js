export function errorMessage(error) {

    const messages = [
        error.response?.data?.message,
        error.response?.data?.error,
        error.response?.data?.erreur,
        error.message
    ];

    return messages.find(
        msg => typeof msg === 'string' && msg.trim()
    ) || 'Une erreur est survenue.';

}