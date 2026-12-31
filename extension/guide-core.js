export const AI_SERVICES = {
  Gemini: 'https://gemini.google.com/app',
  ChatGPT: 'https://chatgpt.com/',
};

export function makePrompt(goal) {
  return `나는 다음 목표를 달성하고 싶어요: "${goal}".

초보자도 따라 할 수 있도록 한국어로 실행 단계를 작성해 주세요.
각 단계는 한 가지 행동만 담고, 짧고 구체적으로 번호를 붙여 주세요.
사용자가 직접 확인하며 진행할 수 있게 설명해 주세요.
불필요한 설명이나 API 사용 안내는 제외해 주세요.`;
}

export function makeScreenPrompt(goal, step) {
  return `목표: "${goal}"\n현재 단계: "${step}"\n\n첨부한 화면에서 현재 단계에 필요한 다음 행동을 한국어로 짧게 알려 주세요. 클릭해야 할 요소의 화면 표시 문구도 알려 주세요. 화면에 없는 정보를 추측하지 말고, 민감한 정보는 반복하지 마세요.`;
}

export function parseSteps(response) {
  return response
    .split('\n')
    .map((line) => line.replace(/^\s*(?:(?:\d+[.)]|[-*•])\s*)/, '').trim())
    .filter(Boolean);
}
