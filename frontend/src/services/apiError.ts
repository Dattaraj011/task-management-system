
import axios from 'axios'

export const getApiErrorMessage = (
  error: unknown,
  fallbackMessage: string,
): string => {
  if (axios.isAxiosError(error)) {
    // Backend did not respond
    if (!error.response) {
      return 'Unable to connect to the server. Please check whether the backend is running.'
    }

    const responseData = error.response.data

    // Backend returned a plain text message
    if (typeof responseData === 'string') {
      return responseData
    }

    // Backend returned ErrorResponseDTO
    if (
      responseData &&
      typeof responseData === 'object' &&
      'message' in responseData &&
      typeof responseData.message === 'string'
    ) {
      return responseData.message
    }
  }

  return fallbackMessage
}
