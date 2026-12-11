/**
 * 페이지 이름: 수업 평가
 * 페이지 주소: https://klas.kw.ac.kr/std/cps/inqire/LctreEvlViewStdPage.do
 */

const scores = ['1', '2', '3', '4', '5'];

export default () => {
  // 일괄 선택 기능
  $('#appModule .tablegw').first().before(`
    <div class="klas-helper-evaluation-bulk" style="border: 1px solid #ddd; margin: 20px 0 35px 0">
      <div style="background-color: #d3e9f8; border-bottom: 1px solid #ddd; font-weight: bold; padding: 5px; text-align: center">일괄 선택 기능</div>
      <div style="overflow: hidden; padding: 10px 0; text-align: center">
        <div style="float: left; width: 25%">
          <input type="radio" name="auto" id="auto-2" value="2">
          <label for="auto-2" style="margin: 0">그렇지 않다</label>
        </div>
        <div style="float: left; width: 25%">
          <input type="radio" name="auto" id="auto-3" value="3">
          <label for="auto-3" style="margin: 0">보통이다</label>
        </div>
        <div style="float: left; width: 25%">
          <input type="radio" name="auto" id="auto-4" value="4">
          <label for="auto-4" style="margin: 0">그렇다</label>
        </div>
        <div style="float: left; width: 25%">
          <input type="radio" name="auto" id="auto-5" value="5">
          <label for="auto-5" style="margin: 0">정말 그렇다</label>
        </div>
      </div>
    </div>
  `);

  $('#appModule .klas-helper-evaluation-bulk input[name="auto"]').on('click', function () {
    const optionsByQuestion = new Map();
    for (const radio of document.querySelectorAll('#appModule .tablegw input[type="radio"][name]')) {
      const options = optionsByQuestion.get(radio.name) ?? new Map();
      options.set(radio.value, radio);
      optionsByQuestion.set(radio.name, options);
    }

    // 예/아니오나 사유 선택에는 적용하지 않습니다.
    for (const options of optionsByQuestion.values()) {
      if (options.size === scores.length && scores.every((score) => options.has(score))) {
        // 실제 문항의 라디오를 통해 KLAS의 응답 상태를 갱신합니다.
        options.get(this.value).click();
      }
    }
  });
};
