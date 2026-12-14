// Browser globals supplied by the LMS shell when checking the standalone runtime.
declare var App: {me(): {id:string,role:string} | null; render():void};
declare var Player: {esc(value:unknown):string};
declare var DB: {C:{grades: Array<Record<string,any>>}};
type RuntimeAPI<K extends string> = Record<K,(...args:any[])=>any>;
declare var XAKeyPoints: RuntimeAPI<'has'|'points'|'ready'|'render'|'renderLocked'|'wire'>;
declare var XAInteractiveWorksheet: RuntimeAPI<'mount'|'supports'>;
declare var XACurriculumRoutes: RuntimeAPI<'matchCurriculumRoute'>;
declare var FrontPageInteractiveQuiz: RuntimeAPI<'retryData'>;
declare var PreKQuizAdapter: RuntimeAPI<'available'|'open'>;
declare var SharedQuizAdapter: typeof PreKQuizAdapter;
declare var LegacyMathQuizAdapter: typeof PreKQuizAdapter;
interface Window {
  XA_MATH_WORD_BANKS: Record<string, [string,string][]>;
  XA_PILOTS: Array<Record<string,any>>;
  XA_PRODUCTION_LESSONS: Array<Record<string,any>>;
  XACurriculum: Record<string,unknown>;
}

interface Window {
  XA_AUTHORED_WORKSHEETS: Record<string,unknown>;
  XA_PREK_ELAR_WORKSHEETS: Record<string,unknown>;
  XA_KEY_POINTS: Record<string,any>;
  XARelease: {mount(lesson:{id:string}):Promise<void>};
  XPSync?: {token?:string,transport?:{get(url:string): Promise<any>,post(url:string,payload:unknown):Promise<any>}};
}
