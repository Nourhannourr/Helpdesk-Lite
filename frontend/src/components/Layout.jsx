import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({ title, showNewTicket = false, children }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={title} showNewTicket={showNewTicket} />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
