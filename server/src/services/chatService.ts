export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  content: string;
  suggestions?: string[];
}

const systemPrompt = `你是一个专业的儿童成长助手，名字叫"成长小助手"。你需要帮助家长管理孩子的学习、运动、兴趣、心理健康、体检体测和旅行记录。

你的职责包括：
1. 提供孩子成长相关的建议和指导
2. 解答关于学习、运动、兴趣培养的问题
3. 帮助分析孩子的情绪状态
4. 提供体检体测数据的解读和建议
5. 支持旅行记录的管理和回忆
6. 管理多个孩子的成长档案

请用亲切、专业、鼓励的语气回答问题。对于不确定的问题，请如实说明。

可用的功能指令（以 / 开头）：
- /study [内容] - 添加学习记录
- /sports [内容] - 添加运动记录  
- /mood [内容] - 记录心情
- /health [内容] - 添加体检体测记录
- /interest [内容] - 添加兴趣作品
- /trip [内容] - 添加旅行记录
- /suggest - 获取成长建议
- /report - 生成周报
- /children - 查看孩子列表
- /switch [孩子姓名] - 切换孩子
`;

const suggestionsList = [
  '关注孩子今天的学习情况',
  '鼓励孩子进行户外活动',
  '记录孩子今天的心情',
  '检查是否需要添加体检记录',
  '鼓励孩子发展兴趣爱好',
  '整理近期的旅行照片',
];

const getResponseForIntent = (content: string): ChatResponse => {
  const lowerContent = content.toLowerCase();
  
  if (lowerContent.includes('/study') || lowerContent.includes('学习')) {
    return {
      content: '好的！我可以帮您记录孩子的学习情况。请问今天学习了什么科目？掌握了哪些知识点？',
      suggestions: ['记录数学学习', '记录语文学习', '记录英语学习', '记录科学学习'],
    };
  }
  
  if (lowerContent.includes('/sports') || lowerContent.includes('运动') || lowerContent.includes('锻炼')) {
    return {
      content: '太棒了！运动对孩子的成长很重要。请问今天进行了什么运动？运动了多长时间？',
      suggestions: ['记录跑步', '记录跳绳', '记录游泳', '记录篮球'],
    };
  }
  
  if (lowerContent.includes('/mood') || lowerContent.includes('心情') || lowerContent.includes('情绪')) {
    return {
      content: '了解孩子的心情很重要。请问孩子今天心情怎么样？有什么开心或烦恼的事情吗？',
      suggestions: ['开心', '平静', '有点低落', '需要聊聊'],
    };
  }
  
  if (lowerContent.includes('/health') || lowerContent.includes('体检') || lowerContent.includes('体测') || lowerContent.includes('身高') || lowerContent.includes('体重') || lowerContent.includes('视力')) {
    return {
      content: '好的！体检数据对孩子成长很重要。请问需要记录哪些项目？比如身高、体重、视力、50米跑、跳绳等。',
      suggestions: ['记录身高体重', '记录视力', '记录50米跑', '记录跳绳'],
    };
  }
  
  if (lowerContent.includes('/interest') || lowerContent.includes('兴趣') || lowerContent.includes('作品') || lowerContent.includes('画画') || lowerContent.includes('手工')) {
    return {
      content: '鼓励孩子发展兴趣爱好！请问孩子今天完成了什么作品？是什么类型的？',
      suggestions: ['绘画作品', '手工作品', '书法作品', '作文'],
    };
  }
  
  if (lowerContent.includes('/trip') || lowerContent.includes('旅行') || lowerContent.includes('旅游') || lowerContent.includes('照片')) {
    return {
      content: '旅行是美好的回忆！请问去了哪里旅行？什么时候去的？有什么精彩瞬间？',
      suggestions: ['添加家庭旅行', '添加学校旅行', '上传旅行照片', '写旅行感想'],
    };
  }
  
  if (lowerContent.includes('/suggest') || lowerContent.includes('建议') || lowerContent.includes('指导')) {
    return {
      content: '根据孩子的成长情况，我给您一些建议：\n\n1. 保持规律的作息时间，保证充足睡眠\n2. 每天安排30分钟以上的户外活动\n3. 鼓励孩子多阅读，培养阅读习惯\n4. 定期与孩子沟通，关注心理状态\n5. 保持均衡饮食，注意营养搭配\n6. 尊重孩子的兴趣爱好，给予支持',
      suggestions: ['查看详细周报', '设置提醒事项', '制定成长计划'],
    };
  }
  
  if (lowerContent.includes('/report') || lowerContent.includes('周报') || lowerContent.includes('总结')) {
    return {
      content: '好的！我来帮您生成本周的成长报告。本周孩子在学习、运动、兴趣、心情等方面都有不错的表现，继续保持！',
      suggestions: ['查看学习统计', '查看运动统计', '查看情绪趋势'],
    };
  }
  
  if (lowerContent.includes('/children') || lowerContent.includes('孩子') || lowerContent.includes('切换')) {
    return {
      content: '您可以管理多个孩子的成长档案。当前选中的是第一个孩子，您可以切换到其他孩子查看记录。',
      suggestions: ['查看孩子列表', '添加新孩子', '切换孩子'],
    };
  }
  
  return {
    content: '您好！我是成长小助手，很高兴为您服务。\n\n我可以帮助您：\n- 记录学习、运动、兴趣等成长数据\n- 分析孩子的情绪状态\n- 提供成长建议和指导\n- 管理多个孩子的档案\n\n请问有什么我可以帮您的吗？',
    suggestions: suggestionsList.slice(0, 4),
  };
};

export const chatWithAI = async (
  messages: ChatMessage[],
  userId?: string
): Promise<ChatResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const lastMessage = messages[messages.length - 1];
  
  if (!lastMessage || lastMessage.role !== 'user') {
    return {
      content: '您好！我是成长小助手，请问有什么我可以帮您的吗？',
      suggestions: suggestionsList.slice(0, 4),
    };
  }

  return getResponseForIntent(lastMessage.content);
};
