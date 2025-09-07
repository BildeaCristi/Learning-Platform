export function useNotification() {
  const snackbar = useSnackbar()

  /**
   * Show a success notification
   * @param message The success message to display
   */
  const showSuccess = (message: string) => {
    snackbar.add({
      title: 'Success',
      text: message,
      type: "success",
      duration: 3000,
    })
  }

  /**
   * Show an error notification
   * @param message The error message to display
   */
  const showError = (message: string) => {
    snackbar.add({
      title: 'Error',
      text: message,
      type: "error",
      duration: 3000,
    })
  }

  /**
   * Show an info notification
   * @param message The info message to display
   */
  const showInfo = (message: string) => {
    snackbar.add({
      title: 'Info',
      text: message,
      type: "info",
      duration: 3000,
    })
  }

  /**
   * Handle API response errors and display in snackbar
   * @param response The API response object
   * @param defaultMessage Optional fallback message if no specific errors are found
   * @returns Whether the response was successful
   */
  const showApiErrors = (
    response: { isSuccess: boolean; errors?: string[] | null },
    defaultMessage = 'An unexpected error occurred'
  ): boolean => {
    if (!response.isSuccess) {
      if (response.errors?.length) {
        if (response.errors.length > 1) {
          showError(`Multiple errors occurred: ${response.errors.join(', ')}`);
        } else {
          showError(response.errors[0]);
        }
      }
      else {
        showError(defaultMessage)
      }
      return false
    }
    return true
  }

  return {
    showSuccess,
    showError,
    showInfo,
    showApiErrors: showApiErrors
  }
} 
