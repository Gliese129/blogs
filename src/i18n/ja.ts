import type { Dict } from './index';

const ja: Dict = {
  htmlLang: 'ja',
  langName: '日本語',
  siteName: 'Gliese129 のブログ',
  tagline: '開発中に出会った問題と、それを解き明かすまでの記録。',
  allPosts: 'すべての記事',
  categories: { web: 'Web' },
  minutes: (n) => `約 ${n} 分`,
  toc: '目次',
  language: '言語',
  skit: '小劇場',
  aside: '番外編',
  expand: '会話を開く',
  collapse: '閉じる',
  copy: 'コピー',
  copied: 'コピーしました',
  copyFailed: 'コピーできませんでした',
  chartData: 'データを見る',
  chartSampled: (n: number) => `${n} 行ごとに 1 行を表示`,
  notFound: 'ページが見つかりません',
  backHome: 'ホームへ戻る',
  characters: { sig: 'シグリカ', dan: 'ダーニャ' },
};
export default ja;
