'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Bot, Send, ShieldAlert, Siren, User } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Stars } from '@/components/ui';
import { api } from '@/lib/api';
import { taka } from '@/lib/utils';

const PROMPTS = ['I have chest tightness when I climb stairs', 'My child has had a fever for two days', 'I get frequent headaches and dizziness', 'I have an itchy rash on my arms'];
const GREETING = { role: 'assistant', content: 'Hello, I am the MEDNEXA AI Health Assistant. Describe your symptoms and I will suggest the right department and available specialists.' };

export default function AiAssistant() {
  const [msgs, setMsgs] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    const next = [...msgs, { role: 'user', content }];
    setMsgs(next);
    setInput('');
    setBusy(true);
    try {
      const history = next.filter((m) => m !== GREETING).map(({ role, content }) => ({ role, content }));
      const r = await api('/ai/chat', { method: 'POST', body: { messages: history } });
      setMsgs([...next, { role: 'assistant', content: r.reply, department: r.department, doctors: r.doctors, emergency: r.emergency }]);
    } catch (e) {
      toast.error(e.message);
      setMsgs(next.slice(0, -1));
      setInput(content);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-x py-10 max-w-3xl">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold">AI Health Assistant</h1>
      <p className="text-muted mt-1">Get initial guidance on which specialist to see.</p>
      <p className="mt-4 flex gap-2 text-sm card p-3 bg-brand-soft border-0"><ShieldAlert size={18} className="text-brand-strong shrink-0" /> AI suggestions do not replace professional medical advice. If symptoms are severe or sudden, call your local emergency number.</p>

      <div className="card mt-5 flex flex-col h-[34rem]">
        <div className="flex-1 overflow-y-auto p-5 space-y-5" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <span className={`h-8 w-8 shrink-0 rounded-full grid place-items-center ${m.role === 'user' ? 'bg-navy text-white' : 'bg-brand text-on-brand'}`}>{m.role === 'user' ? <User size={16} /> : <Bot size={16} />}</span>
              <div className="max-w-[85%] space-y-3">
                {m.emergency && <p className="flex gap-2 rounded-xl bg-accent/10 text-accent p-3 text-sm font-medium"><Siren size={18} className="shrink-0" /> Your message may describe an emergency. Contact emergency services now rather than waiting for an appointment.</p>}
                <p className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'bg-brand text-on-brand' : 'bg-brand-soft'}`}>{m.content}</p>
                {m.department && (
                  <div className="card p-4">
                    <p className="text-xs text-muted">Recommended department</p>
                    <p className="font-semibold text-brand-strong">{m.department}</p>
                    {m.doctors?.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {m.doctors.map((d) => (
                          <li key={d._id}>
                            <Link href={`/doctors/${d._id}#book`} className="flex items-center gap-3 rounded-xl border border-line p-2.5 hover:border-brand">
                              <Avatar src={d.image} name={d.name} size={38} />
                              <span className="flex-1 min-w-0"><span className="block text-sm font-semibold truncate">{d.name}</span><Stars value={d.rating} count={d.ratingCount} /></span>
                              <span className="text-sm font-semibold">{taka(d.fee)}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link href={`/doctors?department=${encodeURIComponent(m.department)}`} className="btn btn-outline btn-sm mt-3">See all {m.department} specialists</Link>
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && <p className="text-sm text-muted pl-11">Assistant is thinking...</p>}
          <div ref={end} />
        </div>
        {msgs.length === 1 && (
          <div className="px-5 pb-3 flex flex-wrap gap-2">{PROMPTS.map((p) => <button key={p} onClick={() => send(p)} className="btn btn-outline btn-sm">{p}</button>)}</div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="p-3 border-t border-line flex gap-2">
          <input className="input" placeholder="Describe your symptoms" value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} aria-label="Your message" />
          <button className="btn btn-primary" disabled={busy || !input.trim()} aria-label="Send"><Send size={16} /></button>
        </form>
      </div>
    </div>
  );
}
