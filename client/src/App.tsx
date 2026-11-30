import { Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { Sites } from './pages/Sites';
import { Leads } from './pages/Leads';
import { LeadDetail } from './pages/LeadDetail';
import { WidgetBuilder } from './pages/WidgetBuilder';

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout><Dashboard /></Layout>} />
      <Route path="/sites" element={<Layout><Sites /></Layout>} />
      <Route path="/leads" element={<Layout><Leads /></Layout>} />
      <Route path="/leads/:id" element={<Layout><LeadDetail /></Layout>} />
      <Route path="/widget" element={<Layout><WidgetBuilder /></Layout>} />
    </Routes>
  );
}
