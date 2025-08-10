/**
 * Example MCP Server Configurations
 *
 * Uncomment one of these examples in src/index.ts to connect to an MCP server.
 * You can also create your own MCP server connections.
 */

// Weather Information Server
// await bot.connectToMcpServer('npx', ['-y', '@philschmid/weather-mcp']);

// File System Operations Server
// await bot.connectToMcpServer('npx', ['-y', '@fileservers/fs-mcp']);

// Time and Date Server
// await bot.connectToMcpServer('npx', ['-y', '@mcp-world/time-mcp']);

// Custom Local MCP Server (if you have one)
// await bot.connectToMcpServer('node', ['path/to/your/mcp-server.js']);

// Multiple MCP Server Connections (experimental)
// You can connect to multiple servers, but this requires handling conflicts
/*
try {
  await bot.connectToMcpServer('npx', ['-y', '@philschmid/weather-mcp']);
  console.log('Weather server connected');
} catch (error) {
  console.log('Weather server connection failed');
}

try {
  await bot.connectToMcpServer('npx', ['-y', '@mcp-world/time-mcp']);
  console.log('Time server connected');
} catch (error) {
  console.log('Time server connection failed');
}
*/
