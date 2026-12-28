import { handleRequest } from "./app";
import { config } from "./config";

const server = Bun.serve({ port: config.port, fetch: handleRequest });

console.log(`${config.serviceName} service: http://localhost:${server.port}`);
