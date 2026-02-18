import {
  generateSwagger,
  generateApiClientsFromSwagger,
} from "@itzworking/devkit";
import * as path from "path";

console.log("Generating API clients...");
generateSwagger({
  tsConfigPath: path.join(process.cwd(), "tsconfig.json"),
  resourcesFilePath: path.join(process.cwd(), "cdk.itzworking.json"),
  outputDirectory: path.join(process.cwd(), "scripts", "out", "swaggers"),
});

generateApiClientsFromSwagger({
  swaggerDirectory: path.join(process.cwd(), "scripts", "out", "swaggers"),
  outputDirectory: path.join(
    process.cwd(),
    "..",
    "itzjulien-athena-webapp",
    "src",
    "data",
    "apis",
  ),
});
