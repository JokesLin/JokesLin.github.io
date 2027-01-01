(() => {
  const exercises = [
    ['“今年全镇农业产值翻了一倍。”',
      ['年鉴 · 上年全镇农业产值 2,400 万元，按当年价格计算。','快报 · 今年农业产值 0.48 亿元，表头只写了县名。','制表说明 · 快报合计全县四镇，本镇今年的数据尚未拆分。'],
      '上年全镇农业产值为 2,400 万元。今年快报的 0.48 亿元折合 4,800 万元，覆盖全县。缺本镇同口径数据，暂不判断增幅。'],
    ['“新增林地使森林覆盖率增长了 2%。”',
      ['资源表 · 上年森林面积 6,000 公顷，辖区面积 10,000 公顷。','资源表 · 今年森林面积 6,200 公顷，辖区面积 10,000 公顷。','核查记录 · 今年修订了林地分类，尚未把上年数据按新标准重算。'],
      '两张表列出的覆盖率分别为 60% 和 62%，相差 2 个百分点。分类有调整，不能把差额直接当成新增林地。'],
    ['“全县农户普遍面临道路不通的问题。”',
      ['访谈 A · 一位种植户说，采收后常要等两小时，凑齐一车货才能走。','访谈 B · 村干部说货车可以进村，旺季只有一班固定收购车。','走访台账 · 两次访谈来自同一村，其他村尚未走访。'],
      '该村有农户反映旺季等车较久。下一步可核对收购班次和拼车安排。现有材料无法证明道路不通，也不足以推断全县情况。']
  ];
  const get = id => document.getElementById(id);
  const buttons = [...get('claims').children];
  const checks = [...get('sources').querySelectorAll('input')];
  buttons.forEach((button,i) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    const [draft, sources, conclusion] = exercises[i];
    get('draft').textContent = draft;
    checks.forEach((check,j) => {
      check.checked = false;
      check.nextElementSibling.textContent = sources[j];
    });
    function review() {
      const count = checks.filter(c => c.checked).length;
      get('proofCount').textContent = '已核对 ' + count + ' / 3　·　' + (count === 3 ? '建议改写' : '待核实');
      get('revision').textContent = count === 3 ? conclusion :
        ['从一份材料开始，看看原句里的每个判断有没有依据。','再找一份材料，比较年份、对象和范围。','还差一条。别让一个看似合理的解释提前变成结论。'][count];
    }
    get('sources').onchange = review;
    review();
  });
  buttons[0].click();
})();
