// The dashboard's own routes never contain a dot. Anything that looks like a file or a hidden folder and is not
// in the build gets a 404, so scanner probes stop showing up as successful requests.
export const APP_PAGE_PATH = /^(?!.*\/\.)(?!.*\.[^/]*$).*$/;
