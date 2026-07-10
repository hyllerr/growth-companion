export const analyzeStudyImage = async (
  imageUrl: string,
  subject: string
): Promise<{
  questionText: string;
  knowledgePoints: string[];
  aiAnalysis: string;
  practiceQuestions: string[];
}> => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const knowledgePointsMap: Record<string, string[]> = {
    数学: ['四则运算', '分数运算', '几何图形', '应用题'],
    语文: ['阅读理解', '作文技巧', '古诗词', '字词积累'],
    英语: ['单词记忆', '语法规则', '阅读理解', '口语表达'],
    科学: ['自然现象', '生物知识', '物理原理', '化学基础'],
  };

  const knowledgePoints =
    knowledgePointsMap[subject] || ['知识点1', '知识点2', '知识点3'];

  return {
    questionText: `这是一道${subject}题目，考察学生对基础知识的掌握程度。`,
    knowledgePoints: knowledgePoints.slice(0, 3),
    aiAnalysis: `这道题目主要考察${subject}的基础知识点。整体掌握程度良好，建议加强对${knowledgePoints[0]}的练习。解题思路清晰，但需要注意细节处理。`,
    practiceQuestions: [
      `练习题目1：${subject}基础练习`,
      `练习题目2：${subject}进阶训练`,
      `练习题目3：${subject}综合应用`,
    ],
  };
};

export const generateWorkComment = async (
  imageUrl: string,
  title: string,
  category: string
): Promise<{
  aiComment: string;
  tags: string[];
}> => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const tagsMap: Record<string, string[]> = {
    绘画: ['创意十足', '色彩丰富', '线条流畅', '构图精美'],
    手工: ['动手能力强', '创意独特', '做工精细', '设计巧妙'],
    书法: ['笔法工整', '结构匀称', '书写规范', '进步明显'],
    作文: ['文笔流畅', '内容丰富', '结构清晰', '情感真挚'],
  };

  const tags = tagsMap[category] || ['优秀作品', '值得鼓励', '继续努力'];

  return {
    aiComment: `这是一幅${category}作品，标题为"${title}"。整体表现非常出色，展现了孩子的创造力和想象力。作品细节处理到位，色彩搭配和谐，体现了孩子独特的审美视角。建议继续保持这种创作热情，未来一定会有更大的进步！`,
    tags: tags.slice(0, 4),
  };
};

export const analyzeMood = async (
  content: string
): Promise<{
  mood: string;
  moodScore: number;
  keywords: string[];
}> => {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const positiveKeywords = ['开心', '快乐', '高兴', '棒', '好', '喜欢', '爱', '成功', '收获'];
  const negativeKeywords = ['难过', '伤心', '生气', '讨厌', '烦', '累', '害怕', '担心'];

  let score = 7;
  const foundKeywords: string[] = [];

  positiveKeywords.forEach((keyword) => {
    if (content.includes(keyword)) {
      score = Math.min(10, score + 1);
      foundKeywords.push(keyword);
    }
  });

  negativeKeywords.forEach((keyword) => {
    if (content.includes(keyword)) {
      score = Math.max(1, score - 1);
      foundKeywords.push(keyword);
    }
  });

  let mood = '平静';
  if (score >= 9) mood = '非常开心';
  else if (score >= 7) mood = '开心';
  else if (score >= 5) mood = '平静';
  else if (score >= 3) mood = '低落';
  else mood = '难过';

  if (foundKeywords.length === 0) {
    foundKeywords.push('日常记录');
  }

  return {
    mood,
    moodScore: score,
    keywords: foundKeywords.slice(0, 5),
  };
};

export const generateWeeklyReport = async (
  studyData: any[],
  sportsData: any[],
  interestData: any[],
  moodData: any[]
): Promise<{
  studySummary: string;
  sportsSummary: string;
  interestSummary: string;
  moodSummary: string;
  aiSummary: string;
  highlights: string[];
  suggestions: string[];
}> => {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const studyCount = studyData.length;
  const sportsCount = sportsData.length;
  const interestCount = interestData.length;
  const moodAvg =
    moodData.length > 0
      ? moodData.reduce((sum, m) => sum + m.moodScore, 0) / moodData.length
      : 7;

  const studySummary =
    studyCount > 0
      ? `本周共完成 ${studyCount} 次学习记录，涵盖多个学科知识点。学习态度积极，掌握程度逐步提升。`
      : '本周暂无学习记录，建议下周保持学习节奏。';

  const sportsSummary =
    sportsCount > 0
      ? `本周共进行 ${sportsCount} 次运动，运动习惯良好，体能稳步提升。`
      : '本周暂无运动记录，建议下周增加体育锻炼。';

  const interestSummary =
    interestCount > 0
      ? `本周上传了 ${interestCount} 件兴趣作品，展现了丰富的创造力和想象力。`
      : '本周暂无兴趣作品记录，鼓励孩子多尝试不同的兴趣活动。';

  const moodSummary =
    moodData.length > 0
      ? `本周情绪整体${moodAvg >= 7 ? '积极向上' : moodAvg >= 5 ? '平稳' : '需要关注'}，平均情绪指数为 ${moodAvg.toFixed(1)}。`
      : '本周暂无情绪记录，建议每天记录心情变化。';

  const highlights: string[] = [];
  const suggestions: string[] = [];

  if (studyCount >= 5) highlights.push('学习打卡积极，坚持度高');
  if (sportsCount >= 3) highlights.push('运动习惯良好，体能表现出色');
  if (interestCount >= 2) highlights.push('兴趣作品丰富，创造力突出');
  if (moodAvg >= 8) highlights.push('情绪状态极佳，心态积极乐观');

  if (studyCount < 3) suggestions.push('建议增加学习打卡频率，保持学习连贯性');
  if (sportsCount < 2) suggestions.push('建议每周至少进行2-3次体育锻炼');
  if (moodAvg < 6) suggestions.push('多关注孩子情绪变化，及时沟通疏导');
  if (interestCount === 0) suggestions.push('鼓励孩子探索不同的兴趣爱好');

  if (highlights.length === 0) highlights.push('本周整体表现平稳，继续保持');
  if (suggestions.length === 0) suggestions.push('继续保持当前状态，争取更大进步');

  const aiSummary = `本周孩子在各方面都有不错的表现。${studySummary} ${sportsSummary} ${interestSummary} ${moodSummary} 总体来看，孩子在稳步成长，继续保持积极的学习和生活态度！`;

  return {
    studySummary,
    sportsSummary,
    interestSummary,
    moodSummary,
    aiSummary,
    highlights,
    suggestions,
  };
};
