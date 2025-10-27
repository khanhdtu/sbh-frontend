/**
 * Helper function to ignore duplicate key warnings in development
 * Call this function at the top of components that have duplicate key issues
 */
export function ignoreDuplicateKeyWarnings() {
  if (process.env.NODE_ENV === 'development') {
    const originalError = console.error;
    console.error = (...args) => {
      if (args[0]?.includes?.('Encountered two children with the same key')) {
        return; // Ignore duplicate key warnings
      }
      originalError.apply(console, args);
    };
  }
}
