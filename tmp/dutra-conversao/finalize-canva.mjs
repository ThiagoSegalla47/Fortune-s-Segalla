import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const workspace=path.resolve(dir,'../..');
const skill='C:/Users/USUARIO/.codex/plugins/cache/openai-primary-runtime/presentations/26.1015.12040/skills/presentations';
process.env.RUNTIME_NODE_MODULES='C:/Users/USUARIO/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')));
const result=await finalizePresentation({workspaceDir:workspace,candidatePath:path.join(dir,'canva.pptx'),finalPath:path.join(workspace,'output/presentations/Dutra e Vargas - Canva.pptx'),pythonExecutable:'C:/Users/USUARIO/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','13716000,7715250'],explicitTotalSlideCount:22,requiredNativeChartOwnerSlides:[],requiredNativeTableOwnerSlides:[],verifyArtifactToolImport:true,receiptPath:path.join(dir,'validation-canva.json')});
console.log(JSON.stringify({path:result.finalPath,integrity:result.packageIntegrity?.status,layout:result.presentationLayout?.status}));
