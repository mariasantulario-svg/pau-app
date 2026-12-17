import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { Target, Puzzle, Link as LinkIcon, Zap, BookOpen, Search, Gauge, Shuffle, SquarePen, Layers, FileText } from 'lucide-react';
import { Layout } from './components/Layout';
import { LoginPage } from './components/LoginPage';
import { ModuleCard } from './components/ModuleCard';
import { ParagraphEvaluator } from './modules/ParagraphEvaluator';
import { TextReconstructor } from './modules/TextReconstructor';
import { ConnectorBank } from './modules/ConnectorBank';
import { FlashSynonyms } from './modules/FlashSynonyms';
import { PAUSimulator } from './modules/PAUSimulator';
import { SpotTheSpanglish } from './modules/SpotTheSpanglish';
import { ConnectorSpeedMatch } from './modules/ConnectorSpeedMatch';
import { RephrasingGym } from './modules/RephrasingGym';
import { GrammarGapFill } from './modules/GrammarGapFill';
import { CohesionToolkit } from './modules/CohesionToolkit';
import { WritingTemplates } from './modules/WritingTemplates';
import contentData from './data/content.json';
import { useGamification } from './hooks/useGamification';
import { useAuth } from './hooks/useAuth';

// ── Wrapper para módulos con Layout ────────────────────────────────────
const ModuleWrapper = ({
  children,
  username,
  onLogout,
}: {
  children: React.ReactNode;
  username: string;
  onLogout: () => void;
}) => (
  <Layout username={username} onLogout={onLogout}>
    {children}
  </Layout>
);

// ── Home Page ──────────────────────────────────────────────────────────
const HomePage = ({ username }: { username: string }) => {
  const navigate = useNavigate();
  const { completedChallenges } = useGamification();

  const getCompletedCount = (prefix: string) =>
    completedChallenges.filter(id => id.startsWith(prefix)).length;

  return (
    <div>
      {/* Greeting */}
      <div className="mb-10">
        <p className="text-[13px] text-ink-faint font-medium uppercase tracking-wide mb-1">
          Welcome back
        </p>
        <h1 className="text-[34px] sm:text-[40px] font-semibold text-ink tracking-tight leading-tight">
          Hi {username}.
        </h1>
        <p className="text-lg text-ink-mute mt-1">
          Practise your PAU English writing, one module at a time.
        </p>
      </div>

      {/* Section: Writing */}
      <section className="mb-10">
        <h2 className="text-[11px] font-semibold text-ink-faint uppercase tracking-wider mb-3">
          Writing skills
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <ModuleCard
            title="The Paragraph Evaluator"
            description="Rank paragraphs from best to worst and learn what makes a B2/C1 text."
            icon={Target}
            accent="sky"
            onClick={() => navigate('/evaluator')}
            completed={getCompletedCount('paragraph')}
            total={contentData.paragraphEvaluator.length}
          />
          <ModuleCard
            title="The Text Reconstructor"
            description="Rebuild essays by dragging blocks into their logical order."
            icon={Puzzle}
            accent="violet"
            onClick={() => navigate('/reconstructor')}
            completed={getCompletedCount('reconstructor')}
            total={contentData.textReconstructor.length}
          />
          <ModuleCard
            title="Connector Bank"
            description="Place the right connector in each gap to practise cohesion."
            icon={LinkIcon}
            accent="indigo"
            onClick={() => navigate('/connector')}
            completed={getCompletedCount('connector')}
            total={contentData.connectorBank.length}
          />
          <ModuleCard
            title="Flash Synonyms"
            description="Ten-second drills: pick the most refined B2/C1 synonym."
            icon={Zap}
            accent="amber"
            onClick={() => navigate('/flash')}
          />
          <ModuleCard
            title="Spot the Spanglish"
            description="Find the hidden Spanglish errors before the clock runs out."
            icon={Search}
            accent="rose"
            onClick={() => navigate('/spanglish')}
            completed={getCompletedCount('spanglish')}
            total={contentData.spotTheSpanglish.length}
          />
          <ModuleCard
            title="Connector Speed Match"
            description="Pick the right connector against the clock. Each round is faster."
            icon={Gauge}
            accent="teal"
            onClick={() => navigate('/speedmatch')}
          />
          <ModuleCard
            title="Cohesion Toolkit"
            description="Referencing and substitution: avoid repetition with pronouns and stand-ins."
            icon={Layers}
            accent="pink"
            onClick={() => navigate('/cohesion')}
            completed={getCompletedCount('cohesion')}
            total={contentData.cohesionToolkit.length}
          />
          <ModuleCard
            title="Writing Templates"
            description="Learn the structure of each PAU text: opinion, for-and-against, emails, narratives."
            icon={FileText}
            accent="emerald"
            onClick={() => navigate('/writing-templates')}
            completed={getCompletedCount('writing')}
            total={contentData.writingTemplates.length}
          />
        </div>
      </section>

      {/* Section: Grammar */}
      <section className="mb-10">
        <h2 className="text-[11px] font-semibold text-ink-faint uppercase tracking-wider mb-3">
          Grammar
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <ModuleCard
            title="Rephrasing Gym"
            description="Rewrite sentences with a key word: tenses, passive, conditionals, modals, inversion."
            icon={Shuffle}
            accent="emerald"
            onClick={() => navigate('/rephrasing')}
            completed={getCompletedCount('rephrasing')}
            total={contentData.rephrasingGym.length}
          />
          <ModuleCard
            title="Grammar Gap-fill"
            description="Complete short texts by choosing the correct verb form, modal or connector."
            icon={SquarePen}
            accent="cyan"
            onClick={() => navigate('/gapfill')}
            completed={getCompletedCount('gapfill')}
            total={contentData.grammarGapFill.length}
          />
        </div>
      </section>

      {/* Section: Exam tools */}
      <section className="mb-10">
        <h2 className="text-[11px] font-semibold text-ink-faint uppercase tracking-wider mb-3">
          Exam tools
        </h2>
        <ModuleCard
          title="PAU Simulator and regional tips"
          description="Simulate the 10% rule and read the regional tips for Valencia, Murcia and Andalucía."
          icon={BookOpen}
          accent="green"
          onClick={() => navigate('/simulator')}
        />
      </section>

      <p className="text-xs text-ink-faint text-center mt-12">
        Your progress is stored in this browser. Come back each day to keep your streak going.
      </p>
    </div>
  );
};

// ── App principal ──────────────────────────────────────────────────────
function AppRoutes() {
  const { user, loading, login, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-2 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-line border-t-ink rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={login} />;
  }

  const goHome = () => navigate('/');

  return (
    <Routes>
      <Route path="/" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <HomePage username={user.username} />
        </ModuleWrapper>
      } />
      <Route path="/evaluator" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <ParagraphEvaluator onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/reconstructor" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <TextReconstructor onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/connector" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <ConnectorBank onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/flash" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <FlashSynonyms onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/simulator" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <PAUSimulator onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/spanglish" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <SpotTheSpanglish onBack={goHome} exercises={contentData.spotTheSpanglish} />
        </ModuleWrapper>
      } />
      <Route path="/speedmatch" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <ConnectorSpeedMatch onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/rephrasing" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <RephrasingGym onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/gapfill" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <GrammarGapFill onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/cohesion" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <CohesionToolkit onBack={goHome} />
        </ModuleWrapper>
      } />
      <Route path="/writing-templates" element={
        <ModuleWrapper username={user.username} onLogout={logout}>
          <WritingTemplates onBack={goHome} />
        </ModuleWrapper>
      } />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
