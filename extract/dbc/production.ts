// StormJS picks its build when first imported: debug unless NODE_ENV is "production". The debug
// build prints heap-resize noise, so import this module before anything that loads StormJS.
process.env.NODE_ENV ??= 'production'
