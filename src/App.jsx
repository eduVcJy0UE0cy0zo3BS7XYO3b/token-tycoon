import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const TOKENS = {
  GOV: { name: 'ГосТок', color: '#22c55e', symbol: '🏛️' },
  ANTHRO: { name: 'AnthroCoin', color: '#8b5cf6', symbol: '🤖' },
  OPEN: { name: 'OpenBuck', color: '#f97316', symbol: '🔓' },
  GOOGLE: { name: 'GoogleCredit', color: '#4285f4', symbol: '🔵' },
};

const EXCHANGERS = [
  { id: 'central', name: 'ЦентрБиржа', fee: 0.02, risk: 0 },
  { id: 'p2p', name: 'P2P Обмен', fee: 0.07, risk: 0.1 },
  { id: 'black', name: 'Чёрный рынок', fee: 0.15, risk: 0.25 },
];

const MODELS = {
  basic: { name: 'GPT-4o-mini', cost: 3, quality: 0.5, tokens: 'OPEN' },
  medium: { name: 'Claude Sonnet', cost: 8, quality: 0.75, tokens: 'ANTHRO' },
  premium: { name: 'Claude Opus', cost: 25, quality: 0.95, tokens: 'ANTHRO' },
  google: { name: 'Gemini Pro', cost: 6, quality: 0.65, tokens: 'GOOGLE' },
};

const CLIENT_NAMES = {
  startup: ['TechStart', 'InnoLab', 'AIVenture', 'DataSeed', 'NeuralBit'],
  business: ['RetailCorp', 'FinanceHub', 'MediaGroup', 'LogisTech', 'HealthPlus'],
  enterprise: ['MegaCorp', 'GlobalBank', 'AutoGiant', 'PharmaMax', 'EnergyOne'],
  bigtech: ['CloudNine', 'DataScale', 'AIFactory', 'TechTitan', 'ByteForce'],
};

const CLIENT_TYPES = [
  { type: 'startup', pays: 'GOV', budget: [15, 40], qualityNeed: 0.3 },
  { type: 'business', pays: 'OPEN', budget: [40, 100], qualityNeed: 0.6 },
  { type: 'enterprise', pays: 'ANTHRO', budget: [120, 350], qualityNeed: 0.85 },
  { type: 'bigtech', pays: 'GOOGLE', budget: [60, 150], qualityNeed: 0.6 },
];

const SUBSIDY_TEMPLATES = [
  {
    id: 'gov_startup',
    name: 'Стартовый грант',
    provider: 'GOV',
    token: 'GOV',
    total: 100,
    days: 5,
    description: 'Господдержка новых AI-стартапов',
    restrictions: [],
    exchangePenalty: 0,
    cancelPenalty: 0.1,
  },
  {
    id: 'gov_innovation',
    name: 'Грант на инновации',
    provider: 'GOV',
    token: 'GOV',
    total: 150,
    days: 10,
    description: 'Долгосрочная поддержка инноваций',
    restrictions: ['corp_exclusive'],
    exchangePenalty: 0,
    cancelPenalty: 0.15,
  },
  {
    id: 'anthro_partner',
    name: 'Партнёрство Anthropic',
    provider: 'ANTHRO',
    token: 'ANTHRO',
    total: 50,
    days: 7,
    description: 'Токены для партнёров Claude',
    restrictions: ['open_exclusive', 'google_exclusive'],
    exchangePenalty: 0.05,
    cancelPenalty: 0.2,
  },
  {
    id: 'open_exclusive',
    name: 'OpenAI Exclusive',
    provider: 'OPEN',
    token: 'OPEN',
    total: 80,
    days: 8,
    description: 'Эксклюзивное партнёрство с OpenAI',
    restrictions: ['anthro_partner', 'google_exclusive'],
    exchangePenalty: 0.03,
    cancelPenalty: 0.25,
  },
  {
    id: 'google_exclusive',
    name: 'Google Cloud Partner',
    provider: 'GOOGLE',
    token: 'GOOGLE',
    total: 70,
    days: 6,
    description: 'Партнёрство с Google Cloud',
    restrictions: ['anthro_partner', 'open_exclusive'],
    exchangePenalty: 0.04,
    cancelPenalty: 0.2,
  },
  {
    id: 'corp_exclusive',
    name: 'Корпоративный контракт',
    provider: 'ANTHRO',
    token: 'ANTHRO',
    total: 200,
    days: 15,
    description: 'Крупный контракт. Запрещает госгранты.',
    restrictions: ['gov_startup', 'gov_innovation'],
    exchangePenalty: 0.1,
    cancelPenalty: 0.3,
  },
];

const NEWS_EVENTS = [
  { headline: '📈 Anthropic анонсировал Claude 5', effect: { ANTHRO: 0.3 }, delay: 2, description: 'Рост спроса на AnthroCoin' },
  { headline: '⚠️ Утечка данных в OpenAI', effect: { OPEN: -0.25 }, delay: 1, description: 'Падение OpenBuck' },
  { headline: '🏛️ Новая программа господдержки', effect: {}, delay: 2, description: 'Новые гранты для AI', subsidyId: 'gov_innovation' },
  { headline: '🔓 OpenAI ищет партнёров', effect: { OPEN: 0.1 }, delay: 1, description: 'Расширение партнёрки', subsidyId: 'open_exclusive' },
  { headline: '🤖 Anthropic открывает партнёрство', effect: { ANTHRO: 0.15 }, delay: 2, description: 'Новые возможности', subsidyId: 'anthro_partner' },
  { headline: '📉 Крах криптобиржи', effect: { ANTHRO: -0.15, OPEN: -0.2, GOOGLE: -0.1 }, delay: 1, description: 'Паника на рынке' },
  { headline: '🔵 Google расширяет Cloud Partner', effect: { GOOGLE: 0.2 }, delay: 2, description: 'Новые условия', subsidyId: 'google_exclusive' },
  { headline: '🔒 Ужесточение регуляций', effect: { ANTHRO: 0.1, OPEN: -0.1 }, delay: 3, description: 'Безопасные модели в плюсе' },
  { headline: '💼 Корпорации ищут AI-партнёров', effect: { ANTHRO: 0.1 }, delay: 2, description: 'Крупные контракты', subsidyId: 'corp_exclusive' },
];

const TABS = [
  { id: 'main', name: '📊 Главная' },
  { id: 'exchange', name: '🔄 Обмен' },
  { id: 'subsidies', name: '🎁 Субсидии' },
  { id: 'orders', name: '📋 Биржа' },
  { id: 'news', name: '📰 Новости' },
  { id: 'log', name: '📜 Лог' },
];

export default function NeurosetInc() {
  const [day, setDay] = useState(1);
  const [wallet, setWallet] = useState({ GOV: 0, ANTHRO: 0, OPEN: 0, GOOGLE: 0 });
  const [rates, setRates] = useState({ GOV: 1, ANTHRO: 2.5, OPEN: 0.8, GOOGLE: 1.2 });
  const [rateHistory, setRateHistory] = useState([{ day: 1, GOV: 1, ANTHRO: 2.5, OPEN: 0.8, GOOGLE: 1.2 }]);
  const [reputation, setReputation] = useState(50);
  const [orderBoard, setOrderBoard] = useState([]);
  const [log, setLog] = useState(['День 1: Добро пожаловать в Нейросеть Inc.!']);
  const [selectedExchanger, setSelectedExchanger] = useState('central');
  const [exchangeFrom, setExchangeFrom] = useState('GOV');
  const [exchangeTo, setExchangeTo] = useState('ANTHRO');
  const [exchangeAmount, setExchangeAmount] = useState(10);
  const [gameOver, setGameOver] = useState(false);
  const [activeTab, setActiveTab] = useState('main');
  
  // Фильтры для биржи заказов
  const [filterPayToken, setFilterPayToken] = useState('ALL');
  const [filterMinBudget, setFilterMinBudget] = useState(0);
  const [filterMaxBudget, setFilterMaxBudget] = useState(999);
  const [filterClientType, setFilterClientType] = useState('ALL');
  
  // Субсидии: received = сколько уже получено
  const [activeSubsidies, setActiveSubsidies] = useState([
    { ...SUBSIDY_TEMPLATES[0], remaining: 100, daysLeft: 5, received: 0 }
  ]);
  const [availableSubsidies, setAvailableSubsidies] = useState([]);
  const [news, setNews] = useState([
    { id: 0, headline: '🎉 Открытие Нейросеть Inc.!', description: 'Вы получили стартовый грант. Выплаты начнутся автоматически.', dayPosted: 1 }
  ]);
  const [pendingEffects, setPendingEffects] = useState([]);

  const addLog = (msg) => setLog(prev => [`День ${day}: ${msg}`, ...prev].slice(0, 100));

  const canAcceptSubsidy = (subsidyId) => {
    const template = SUBSIDY_TEMPLATES.find(s => s.id === subsidyId);
    if (!template) return false;
    if (activeSubsidies.some(s => s.id === subsidyId)) return false;
    
    for (const active of activeSubsidies) {
      if (active.restrictions.includes(subsidyId)) return false;
      if (template.restrictions.includes(active.id)) return false;
    }
    return true;
  };

  const getExchangePenalty = () => {
    return activeSubsidies.reduce((sum, s) => sum + s.exchangePenalty, 0);
  };

  const acceptSubsidy = (subsidyId) => {
    if (!canAcceptSubsidy(subsidyId)) return;
    const template = SUBSIDY_TEMPLATES.find(s => s.id === subsidyId);
    setActiveSubsidies(prev => [...prev, { ...template, remaining: template.total, daysLeft: template.days, received: 0 }]);
    setAvailableSubsidies(prev => prev.filter(s => s.id !== subsidyId));
    addLog(`✅ Принята субсидия: ${template.name}`);
  };

  const cancelSubsidy = (subsidyId) => {
    const sub = activeSubsidies.find(s => s.id === subsidyId);
    if (!sub) return;
    
    const penaltyAmount = Math.ceil(sub.received * (1 + sub.cancelPenalty));
    
    if (wallet[sub.token] < penaltyAmount) {
      addLog(`❌ Недостаточно ${TOKENS[sub.token].symbol} для отмены (нужно ${penaltyAmount})`);
      return;
    }
    
    setWallet(prev => ({ ...prev, [sub.token]: prev[sub.token] - penaltyAmount }));
    setActiveSubsidies(prev => prev.filter(s => s.id !== subsidyId));
    addLog(`🚫 Субсидия "${sub.name}" отменена. Возврат: ${penaltyAmount} ${TOKENS[sub.token].symbol}`);
  };

  // Автоматические выплаты субсидий
  const processSubsidies = (newDay) => {
    setActiveSubsidies(prev => {
      const updated = [];
      prev.forEach(sub => {
        if (sub.remaining <= 0 || sub.daysLeft <= 0) return;
        
        const template = SUBSIDY_TEMPLATES.find(t => t.id === sub.id);
        const payout = Math.min(Math.ceil(template.total / template.days), sub.remaining);
        
        setWallet(w => ({ ...w, [sub.token]: w[sub.token] + payout }));
        setLog(l => [`День ${newDay}: 💰 +${payout} ${TOKENS[sub.token].symbol} (${sub.name})`, ...l].slice(0, 100));
        
        const newRemaining = sub.remaining - payout;
        const newDaysLeft = sub.daysLeft - 1;
        const newReceived = sub.received + payout;
        
        if (newRemaining > 0 && newDaysLeft > 0) {
          updated.push({ ...sub, remaining: newRemaining, daysLeft: newDaysLeft, received: newReceived });
        } else {
          setLog(l => [`День ${newDay}: 📋 Субсидия "${sub.name}" завершена`, ...l].slice(0, 100));
        }
      });
      return updated;
    });
  };

  // Генерация заказов на бирже
  const generateOrders = (newDay) => {
    const newOrders = [];
    const count = 3 + Math.floor(Math.random() * 4); // 3-6 новых заказов
    
    for (let i = 0; i < count; i++) {
      const type = CLIENT_TYPES[Math.floor(Math.random() * CLIENT_TYPES.length)];
      const names = CLIENT_NAMES[type.type];
      const name = names[Math.floor(Math.random() * names.length)];
      const budget = type.budget[0] + Math.floor(Math.random() * (type.budget[1] - type.budget[0]));
      
      newOrders.push({
        id: Date.now() + i,
        clientName: name,
        clientType: type.type,
        pays: type.pays,
        budget,
        qualityNeed: type.qualityNeed,
        expiresAt: newDay + 2 + Math.floor(Math.random() * 3),
        postedAt: newDay,
      });
    }
    
    setOrderBoard(prev => {
      // Удаляем просроченные
      const active = prev.filter(o => o.expiresAt > newDay);
      return [...active, ...newOrders].slice(-20); // Максимум 20 заказов
    });
  };

  const nextDay = () => {
    if (gameOver) return;
    const newDay = day + 1;
    setDay(newDay);

    // Автоматические выплаты субсидий
    processSubsidies(newDay);

    // Курсы
    setRates(prev => {
      let newRates = {
        GOV: 1,
        ANTHRO: Math.max(0.5, prev.ANTHRO + (Math.random() - 0.5) * 0.15),
        OPEN: Math.max(0.2, prev.OPEN + (Math.random() - 0.5) * 0.1),
        GOOGLE: Math.max(0.3, prev.GOOGLE + (Math.random() - 0.5) * 0.12),
      };
      
      pendingEffects.filter(e => e.effectDay === newDay).forEach(effect => {
        Object.entries(effect.changes).forEach(([token, change]) => {
          if (token !== 'GOV') newRates[token] = Math.max(0.1, newRates[token] * (1 + change));
        });
        const changes = Object.entries(effect.changes).map(([t, c]) => `${TOKENS[t].name} ${c > 0 ? '+' : ''}${(c * 100).toFixed(0)}%`).join(', ');
        setLog(l => [`День ${newDay}: 📊 Рынок: ${changes}`, ...l].slice(0, 100));
      });
      setPendingEffects(p => p.filter(e => e.effectDay !== newDay));
      setRateHistory(h => [...h, { day: newDay, ...newRates }].slice(-30));
      return newRates;
    });

    // Генерация заказов
    generateOrders(newDay);

    // Новости
    if (Math.random() < 0.35) {
      const event = NEWS_EVENTS[Math.floor(Math.random() * NEWS_EVENTS.length)];
      setNews(prev => [{ id: Date.now(), ...event, dayPosted: newDay, effectDay: Object.keys(event.effect).length ? newDay + event.delay : null }, ...prev].slice(0, 20));
      
      if (Object.keys(event.effect).length > 0) {
        setPendingEffects(prev => [...prev, { effectDay: newDay + event.delay, changes: event.effect }]);
      }
      
      if (event.subsidyId) {
        const template = SUBSIDY_TEMPLATES.find(s => s.id === event.subsidyId);
        if (template && !availableSubsidies.some(s => s.id === event.subsidyId) && !activeSubsidies.some(s => s.id === event.subsidyId)) {
          setAvailableSubsidies(prev => [...prev, template]);
          setLog(l => [`День ${newDay}: 🎁 Новая субсидия: ${template.name}`, ...l].slice(0, 100));
        }
      }
    }

    // Банкротство
    setTimeout(() => {
      setWallet(w => {
        setRates(r => {
          const totalValue = Object.entries(w).reduce((sum, [k, v]) => sum + v * r[k], 0);
          setActiveSubsidies(s => {
            if (totalValue < 5 && reputation < 20 && s.length === 0 && newDay > 10) {
              setGameOver(true);
              setLog(l => [`День ${newDay}: 💀 БАНКРОТСТВО!`, ...l]);
            }
            return s;
          });
          return r;
        });
        return w;
      });
    }, 0);
  };

  const doExchange = () => {
    if (exchangeFrom === exchangeTo) return;
    const exchanger = EXCHANGERS.find(e => e.id === selectedExchanger);
    const amount = Math.min(exchangeAmount, wallet[exchangeFrom]);
    if (amount <= 0) return;

    if (Math.random() < exchanger.risk) {
      const lost = Math.floor(amount * 0.5);
      addLog(`⚠️ Сделка сорвалась! -${lost} ${TOKENS[exchangeFrom].symbol}`);
      setWallet(prev => ({ ...prev, [exchangeFrom]: prev[exchangeFrom] - lost }));
      return;
    }

    const totalFee = exchanger.fee + getExchangePenalty();
    const toAmount = (amount * rates[exchangeFrom] / rates[exchangeTo]) * (1 - totalFee);
    setWallet(prev => ({ ...prev, [exchangeFrom]: prev[exchangeFrom] - amount, [exchangeTo]: prev[exchangeTo] + toAmount }));
    addLog(`🔄 ${amount} ${TOKENS[exchangeFrom].symbol} → ${toAmount.toFixed(1)} ${TOKENS[exchangeTo].symbol}`);
  };

  const takeOrder = (order, modelKey) => {
    const model = MODELS[modelKey];
    if (wallet[model.tokens] < model.cost) { 
      addLog(`❌ Нет ${TOKENS[model.tokens].name}`); 
      return; 
    }

    setWallet(prev => ({ ...prev, [model.tokens]: prev[model.tokens] - model.cost }));

    if (model.quality < order.qualityNeed && Math.random() > model.quality / order.qualityNeed) {
      addLog(`😠 ${order.clientName} недоволен! -10 репутации`);
      setReputation(prev => Math.max(0, prev - 10));
      setOrderBoard(prev => prev.filter(o => o.id !== order.id));
      return;
    }

    setWallet(prev => ({ ...prev, [order.pays]: prev[order.pays] + order.budget }));
    setReputation(prev => Math.min(100, prev + 3));
    setOrderBoard(prev => prev.filter(o => o.id !== order.id));
    addLog(`✅ Заказ ${order.clientName}: +${order.budget} ${TOKENS[order.pays].symbol}`);
  };

  const totalValue = Object.entries(wallet).reduce((sum, [k, v]) => sum + v * rates[k], 0);
  const exchangeRateHistory = rateHistory.map(p => ({ day: p.day, rate: p[exchangeFrom] / p[exchangeTo] }));
  const penalty = getExchangePenalty();

  // Фильтрованные заказы
  const filteredOrders = useMemo(() => {
    return orderBoard.filter(o => {
      if (filterPayToken !== 'ALL' && o.pays !== filterPayToken) return false;
      if (o.budget < filterMinBudget || o.budget > filterMaxBudget) return false;
      if (filterClientType !== 'ALL' && o.clientType !== filterClientType) return false;
      return true;
    }).sort((a, b) => b.budget - a.budget);
  }, [orderBoard, filterPayToken, filterMinBudget, filterMaxBudget, filterClientType]);

  const clientTypeLabels = { startup: 'Стартап', business: 'Бизнес', enterprise: 'Корпорация', bigtech: 'BigTech' };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-2">
      <div className="max-w-2xl mx-auto">
        <header className="text-center mb-3">
          <h1 className="text-xl font-bold text-cyan-400">🧠 Нейросеть Inc.</h1>
          <div className="text-sm text-gray-400">День {day} | ⭐{reputation} | 💰{totalValue.toFixed(0)}</div>
        </header>

        <div className="flex justify-center mb-3">
          <button onClick={nextDay} disabled={gameOver} className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 font-bold disabled:opacity-50">
            → След. день
          </button>
        </div>

        {gameOver && (
          <div className="bg-red-900/50 border border-red-500 rounded p-3 mb-3 text-center">
            <p className="font-bold">Игра окончена!</p>
            <button onClick={() => window.location.reload()} className="mt-2 px-3 py-1 bg-red-600 rounded">Заново</button>
          </div>
        )}

        <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-1 rounded text-sm whitespace-nowrap ${activeTab === tab.id ? 'bg-cyan-600' : 'bg-gray-700'}`}
            >
              {tab.name}
              {tab.id === 'orders' && <span className="ml-1 bg-gray-600 text-xs px-1 rounded">{filteredOrders.length}</span>}
              {tab.id === 'subsidies' && (availableSubsidies.length > 0 || activeSubsidies.length > 0) && (
                <span className="ml-1 bg-yellow-500 text-xs px-1 rounded">{availableSubsidies.length > 0 ? `+${availableSubsidies.length}` : activeSubsidies.length}</span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'main' && (
          <>
            <section className="bg-gray-800 rounded p-3 mb-3">
              <h2 className="font-bold mb-2">💳 Кошелёк</h2>
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(TOKENS).map(([key, token]) => (
                  <div key={key} className="bg-gray-700 rounded p-2 text-center" style={{ borderLeft: `3px solid ${token.color}` }}>
                    <div className="text-lg">{token.symbol}</div>
                    <div className="font-bold">{wallet[key].toFixed(1)}</div>
                    <div className="text-xs text-gray-400">{token.name}</div>
                  </div>
                ))}
              </div>
            </section>
            {activeSubsidies.length > 0 && (
              <section className="bg-gray-800 rounded p-3 mb-3">
                <h2 className="font-bold mb-2">🎁 Активные субсидии</h2>
                {activeSubsidies.map(sub => (
                  <div key={sub.id} className="bg-gray-700 rounded p-2 mb-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-sm">{sub.name}</div>
                        <div className="text-xs text-gray-400">
                          Осталось: {sub.remaining} {TOKENS[sub.token].symbol} ({sub.daysLeft} дн.)
                        </div>
                        <div className="text-xs text-green-400">Авто-выплата: ~{Math.ceil(sub.total / SUBSIDY_TEMPLATES.find(t => t.id === sub.id).days)}/день</div>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            )}
            <section className="bg-gray-800 rounded p-3">
              <h2 className="font-bold mb-2">📈 Статистика</h2>
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="bg-gray-700 rounded p-2">
                  <div className="font-bold text-cyan-400">{totalValue.toFixed(0)}</div>
                  <div className="text-xs text-gray-400">Капитал</div>
                </div>
                <div className="bg-gray-700 rounded p-2">
                  <div className="font-bold text-yellow-400">{reputation}</div>
                  <div className="text-xs text-gray-400">Репутация</div>
                </div>
                <div className="bg-gray-700 rounded p-2">
                  <div className="font-bold text-purple-400">{orderBoard.length}</div>
                  <div className="text-xs text-gray-400">Заказов</div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'exchange' && (
          <section className="bg-gray-800 rounded p-3">
            <h2 className="font-bold mb-2">🔄 Обменник</h2>
            <div className="flex gap-1 mb-3">
              {EXCHANGERS.map(ex => (
                <button key={ex.id} onClick={() => setSelectedExchanger(ex.id)} className={`px-2 py-1 rounded text-xs ${selectedExchanger === ex.id ? 'bg-cyan-600' : 'bg-gray-700'}`}>
                  {ex.name} {(ex.fee * 100).toFixed(0)}%{ex.risk > 0 && <span className="text-red-400">⚠️</span>}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <select value={exchangeFrom} onChange={e => setExchangeFrom(e.target.value)} className="bg-gray-700 rounded px-2 py-1 text-sm">
                {Object.keys(TOKENS).map(k => <option key={k} value={k}>{TOKENS[k].symbol} ({wallet[k].toFixed(1)})</option>)}
              </select>
              <span>→</span>
              <select value={exchangeTo} onChange={e => setExchangeTo(e.target.value)} className="bg-gray-700 rounded px-2 py-1 text-sm">
                {Object.keys(TOKENS).map(k => <option key={k} value={k}>{TOKENS[k].symbol}</option>)}
              </select>
              <input type="number" value={exchangeAmount} onChange={e => setExchangeAmount(Number(e.target.value))} className="bg-gray-700 rounded px-2 py-1 w-16 text-sm" min="1" />
            </div>
            {exchangeFrom !== exchangeTo && (
              <>
                <div className="bg-gray-700/50 rounded p-2 mb-3">
                  <div className="text-xs text-gray-400 mb-1">Курс {TOKENS[exchangeFrom].symbol}→{TOKENS[exchangeTo].symbol}: <span className="text-white">{(rates[exchangeFrom] / rates[exchangeTo]).toFixed(4)}</span></div>
                  <div className="h-24">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={exchangeRateHistory}>
                        <XAxis dataKey="day" stroke="#9ca3af" fontSize={10} />
                        <YAxis stroke="#9ca3af" fontSize={10} domain={['auto', 'auto']} />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', fontSize: 12 }} formatter={(v) => [v.toFixed(4), 'Курс']} />
                        <Line type="monotone" dataKey="rate" stroke="#06b6d4" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-gray-700 rounded p-2 mb-3 text-sm">
                  <span className="text-red-400">−{Math.min(exchangeAmount, wallet[exchangeFrom]).toFixed(1)} {TOKENS[exchangeFrom].symbol}</span>
                  <span className="mx-2">→</span>
                  <span className="text-green-400">+{((Math.min(exchangeAmount, wallet[exchangeFrom]) * rates[exchangeFrom] / rates[exchangeTo]) * (1 - EXCHANGERS.find(e => e.id === selectedExchanger).fee - penalty)).toFixed(2)} {TOKENS[exchangeTo].symbol}</span>
                  {penalty > 0 && <div className="text-xs text-orange-400 mt-1">Штраф от субсидий: +{(penalty * 100).toFixed(0)}%</div>}
                </div>
              </>
            )}
            <button onClick={doExchange} disabled={exchangeFrom === exchangeTo} className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 py-2 rounded font-bold">Обменять</button>
          </section>
        )}

        {activeTab === 'subsidies' && (
          <section className="bg-gray-800 rounded p-3">
            <h2 className="font-bold mb-2">🎁 Субсидии</h2>
            {penalty > 0 && <div className="bg-orange-900/30 border border-orange-600 rounded p-2 mb-3 text-sm text-orange-400">⚠️ Штраф к обмену: +{(penalty * 100).toFixed(0)}%</div>}
            
            <h3 className="text-green-400 text-sm font-bold mb-1">Активные ({activeSubsidies.length})</h3>
            {activeSubsidies.length === 0 ? <p className="text-gray-500 text-sm mb-3">Нет активных субсидий</p> : (
              <div className="space-y-2 mb-3">
                {activeSubsidies.map(sub => {
                  const cancelCost = Math.ceil(sub.received * (1 + sub.cancelPenalty));
                  const canCancel = wallet[sub.token] >= cancelCost;
                  return (
                    <div key={sub.id} className="bg-gray-700 rounded p-2">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-bold text-sm">{sub.name} <span style={{ color: TOKENS[sub.provider].color }}>{TOKENS[sub.provider].symbol}</span></div>
                          <div className="text-xs text-gray-400">{sub.description}</div>
                          <div className="text-xs mt-1">
                            <span className="text-green-400">{sub.remaining} {TOKENS[sub.token].symbol}</span> осталось ({sub.daysLeft} дн.)
                          </div>
                          <div className="text-xs text-gray-400">Получено: {sub.received} {TOKENS[sub.token].symbol}</div>
                          {sub.exchangePenalty > 0 && <div className="text-xs text-orange-400">📉 +{(sub.exchangePenalty * 100).toFixed(0)}% к обмену</div>}
                        </div>
                        <div className="text-right">
                          <button
                            onClick={() => cancelSubsidy(sub.id)}
                            disabled={!canCancel}
                            className={`text-xs px-2 py-1 rounded ${canCancel ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 opacity-50'}`}
                          >
                            Отменить
                          </button>
                          <div className="text-xs text-red-400 mt-1">
                            Возврат: {cancelCost} {TOKENS[sub.token].symbol}
                          </div>
                          <div className="text-xs text-gray-500">
                            (+{(sub.cancelPenalty * 100).toFixed(0)}% штраф)
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            <h3 className="text-yellow-400 text-sm font-bold mb-1">Доступные ({availableSubsidies.length})</h3>
            {availableSubsidies.length === 0 ? <p className="text-gray-500 text-sm">Следите за новостями</p> : (
              <div className="space-y-2">
                {availableSubsidies.map(sub => {
                  const canAccept = canAcceptSubsidy(sub.id);
                  return (
                    <div key={sub.id} className={`bg-gray-700 rounded p-2 ${!canAccept ? 'opacity-50' : ''}`}>
                      <div className="font-bold text-sm">{sub.name} <span style={{ color: TOKENS[sub.provider].color }}>{TOKENS[sub.provider].symbol}</span></div>
                      <div className="text-xs text-gray-400">{sub.description}</div>
                      <div className="text-xs"><span className="text-green-400">{sub.total} {TOKENS[sub.token].symbol}</span> на {sub.days} дней</div>
                      {sub.exchangePenalty > 0 && <div className="text-xs text-orange-400">📉 +{(sub.exchangePenalty * 100).toFixed(0)}% к обмену</div>}
                      <div className="text-xs text-red-400">🚫 Штраф отмены: +{(sub.cancelPenalty * 100).toFixed(0)}%</div>
                      {sub.restrictions.length > 0 && <div className="text-xs text-red-400">⛔ Несовместимо: {sub.restrictions.map(r => SUBSIDY_TEMPLATES.find(t => t.id === r)?.name).join(', ')}</div>}
                      <button onClick={() => acceptSubsidy(sub.id)} disabled={!canAccept} className={`mt-1 w-full py-1 rounded text-sm ${canAccept ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-gray-600'}`}>
                        {canAccept ? 'Принять' : 'Несовместимо'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="bg-gray-800 rounded p-3">
            <h2 className="font-bold mb-2">📋 Биржа заказов</h2>
            
            {/* Фильтры */}
            <div className="bg-gray-700/50 rounded p-2 mb-3">
              <div className="text-xs text-gray-400 mb-2">Фильтры</div>
              <div className="flex flex-wrap gap-2">
                <select value={filterPayToken} onChange={e => setFilterPayToken(e.target.value)} className="bg-gray-700 rounded px-2 py-1 text-xs">
                  <option value="ALL">Все токены</option>
                  {Object.entries(TOKENS).map(([k, t]) => <option key={k} value={k}>{t.symbol} {t.name}</option>)}
                </select>
                <select value={filterClientType} onChange={e => setFilterClientType(e.target.value)} className="bg-gray-700 rounded px-2 py-1 text-xs">
                  <option value="ALL">Все клиенты</option>
                  {Object.entries(clientTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <div className="flex items-center gap-1">
                  <input type="number" value={filterMinBudget} onChange={e => setFilterMinBudget(Number(e.target.value))} className="bg-gray-700 rounded px-1 py-1 w-12 text-xs" placeholder="мин" />
                  <span className="text-xs">-</span>
                  <input type="number" value={filterMaxBudget} onChange={e => setFilterMaxBudget(Number(e.target.value))} className="bg-gray-700 rounded px-1 py-1 w-12 text-xs" placeholder="макс" />
                </div>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="text-center py-4 text-gray-500">📭 Нет подходящих заказов</div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {filteredOrders.map(order => (
                  <div key={order.id} className="bg-gray-700 rounded p-2">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-bold text-sm">{order.clientName}</div>
                        <div className="text-xs text-gray-400">{clientTypeLabels[order.clientType]}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-green-400 font-bold">{order.budget} {TOKENS[order.pays].symbol}</div>
                        <div className={`text-xs ${order.expiresAt - day <= 1 ? 'text-red-400' : 'text-gray-400'}`}>
                          ⏰ {order.expiresAt - day} дн.
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 mb-2">Качество: {(order.qualityNeed * 100).toFixed(0)}%+</div>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(MODELS).map(([key, model]) => {
                        const canAfford = wallet[model.tokens] >= model.cost;
                        const qualityOk = model.quality >= order.qualityNeed;
                        const profit = order.budget - (model.cost * rates[model.tokens] / rates[order.pays]);
                        return (
                          <button 
                            key={key} 
                            onClick={() => takeOrder(order, key)} 
                            disabled={!canAfford}
                            className={`px-2 py-1 rounded text-xs ${!canAfford ? 'bg-gray-600 opacity-50' : qualityOk ? 'bg-green-700 hover:bg-green-600' : 'bg-orange-700 hover:bg-orange-600'}`}
                          >
                            <div>{model.name}</div>
                            <div className="text-xs opacity-75">{model.cost}{TOKENS[model.tokens].symbol} · {(model.quality * 100)}%</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'news' && (
          <section className="bg-gray-800 rounded p-3">
            <h2 className="font-bold mb-2">📰 Новости</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {news.map(item => (
                <div key={item.id} className="bg-gray-700 rounded p-2">
                  <div className="flex justify-between">
                    <span className="font-bold text-sm">{item.headline}</span>
                    <span className="text-xs text-gray-400">д.{item.dayPosted}</span>
                  </div>
                  <p className="text-xs text-gray-300">{item.description}</p>
                  {item.effectDay && item.effectDay > day && <p className="text-xs text-yellow-400">⏳ Эффект: д.{item.effectDay}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'log' && (
          <section className="bg-gray-800 rounded p-3">
            <h2 className="font-bold mb-2">📜 Лог</h2>
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {log.map((entry, i) => <div key={i} className="text-xs text-gray-300 py-1 border-b border-gray-700">{entry}</div>)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
