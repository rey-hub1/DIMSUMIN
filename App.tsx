import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShoppingBag, Trash2, Utensils, 
  Sun, Lock, Send, Plus, Minus, X, Check, Search, HelpCircle, MessageCircle, Clock
} from 'lucide-react';
import { CartItem, DeliveryTime, Product } from './types';
import { PRODUCTS, WHATSAPP_NUMBER, ADDONS, CATEGORIES } from './constants';
import { Button } from './components/Button';

export default function App() {
  const [activeTab, setActiveTab] = useState<'smekda' | 'coming'>('smekda');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [deliveryTime, setDeliveryTime] = useState<DeliveryTime | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Customization State
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [tempAddons, setTempAddons] = useState<string[]>([]);
  const [tempQty, setTempQty] = useState(1);

  // Intersection Observer to sync tabs with scroll position
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-180px 0px -40% 0px',
      threshold: 0
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const categoryId = entry.target.id.replace('section-', '');
          setActiveCategory(categoryId);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    const sections = document.querySelectorAll('[id^="section-"]');
    sections.forEach(section => observer.observe(section));

    return () => observer.disconnect();
  }, [searchQuery]);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isCartOpen || customizingProduct) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isCartOpen, customizingProduct]);

  const scrollToCategory = (categoryId: string) => {
    if (categoryId === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveCategory('all');
      return;
    }

    const element = document.getElementById(`section-${categoryId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveCategory(categoryId);
    }
  };

  const openCustomization = (product: Product) => {
    setCustomizingProduct(product);
    setTempAddons([]);
    setTempQty(1);
  };

  const currentCustomizationPrice = useMemo(() => {
    if (!customizingProduct) return 0;
    const addonsPrice = ADDONS
      .filter(a => tempAddons.includes(a.id))
      .reduce((sum, a) => sum + a.price, 0);
    return (customizingProduct.price + addonsPrice) * tempQty;
  }, [customizingProduct, tempAddons, tempQty]);

  const confirmAddToCart = () => {
    if (!customizingProduct) return;
    const selectedAddonObjects = ADDONS.filter(a => tempAddons.includes(a.id));
    const sortedAddonIds = [...tempAddons].sort().join('-');
    const cartItemId = `${customizingProduct.id}${sortedAddonIds ? '-' + sortedAddonIds : ''}`;

    setCart(prev => {
      const existing = prev.find(item => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map(item => 
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + tempQty } : item
        );
      }
      const addonsTotalPrice = selectedAddonObjects.reduce((s, a) => s + a.price, 0);
      return [...prev, { 
        ...customizingProduct, 
        cartItemId,
        selectedAddons: selectedAddonObjects,
        quantity: tempQty,
        price: customizingProduct.price + addonsTotalPrice
      }];
    });
    setCustomizingProduct(null);
  };

  const updateCartQty = (cartItemId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.cartItemId === cartItemId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const totalAmount = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart]);
  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const handleCheckout = () => {
    if (!deliveryTime) {
      alert("Silakan pilih waktu antar terlebih dahulu!");
      return;
    }
    const itemsList = cart.map(item => {
      const addons = item.selectedAddons.length > 0 
        ? `\n   + ${item.selectedAddons.map(a => a.name).join(', ')}` 
        : '';
      return `- ${item.quantity}x ${item.name} (${item.portion} pcs)${addons}`;
    }).join('\n');

    const message = `Halo Admin Dimsumin! 🥟%0A%0ASaya mau pesan:%0A${encodeURIComponent(itemsList)}%0A%0ATotal: Rp ${totalAmount.toLocaleString('id-ID')}%0AWaktu Antar: ${encodeURIComponent(deliveryTime)}%0A%0A*Kelas: ... (isi di sini)*`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
  };

  const allSections = useMemo(() => {
    return CATEGORIES.map(cat => ({
      category: cat,
      products: PRODUCTS.filter(p => 
        p.category === cat.id && 
        p.available && 
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })).filter(section => section.products.length > 0);
  }, [searchQuery]);

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl overflow-hidden font-sans selection:bg-primary/20">
      <div className="min-h-screen bg-white pb-40">
        {/* Header */}
        <header className="bg-white px-4 pt-4 pb-2 sticky top-0 z-30 shadow-sm border-b border-gray-50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center ">
                {/* <Utensils className="w-5 h-5 text-white" /> */}
                <img src="img/dimsumintranss.png" alt="Girl in a jacket" width="500" height="600" />
              </div>
              <div className="flex flex-col">
                {/* <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">SMEKDA</span> */}
                {/* <span className="text-base font-black text-gray-800 tracking-tight">Dimsumin</span> */}
                <img src="img/dimsumin.png" alt="Girl in a jacket" width="100" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2.5 bg-gray-50 rounded-full text-gray-400"><HelpCircle className="w-5 h-5" /></button>
              <button className="p-2.5 bg-gray-50 rounded-full text-green-500"><MessageCircle className="w-5 h-5" /></button>
              <button onClick={() => setIsCartOpen(true)} className="p-2.5 bg-primary rounded-full text-white relative shadow-lg shadow-primary/30 active:scale-95 transition-transform">
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white font-bold">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="relative mb-5">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Cari dimsum favoritmu..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100 border-none rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button 
              onClick={() => scrollToCategory('all')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${activeCategory === 'all' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-gray-100 text-gray-500'}`}
            >
              Semua
            </button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat.id}
                onClick={() => scrollToCategory(cat.id)}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${activeCategory === cat.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-gray-100 text-gray-500'}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </header>

        {/* Tab Switcher */}
        <div className="px-4 mt-4">
          <div className="bg-gray-100 p-1.5 rounded-2xl flex relative overflow-hidden h-[54px]">
            <button 
              onClick={() => setActiveTab('smekda')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl relative z-10 transition-colors duration-300 ${activeTab === 'smekda' ? 'text-white' : 'text-gray-500'}`}
            >
              SMEKDA
            </button>
            <button 
              disabled
              className="flex-1 py-3 text-sm font-bold rounded-xl relative z-10 flex items-center justify-center gap-2 opacity-40 cursor-not-allowed text-gray-500"
            >
              <Lock className="w-3.5 h-3.5" />
              Coming Soon
            </button>
            <div 
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-primary rounded-xl active-tab-indicator shadow-md ${activeTab === 'smekda' ? 'left-1.5' : 'left-[50%]'}`}
            />
          </div>
        </div>

        {/* Product Sections */}
        <div className="px-4 mt-8 space-y-16">
          {allSections.map(section => (
            <div 
              key={section.category.id} 
              id={`section-${section.category.id}`}
              className="animate-fade-in scroll-mt-[210px]"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="flex flex-col">
                  <h2 className="text-xl font-black text-gray-800 tracking-tight leading-none mb-1">
                    {section.category.label}
                  </h2>
                  <div className="h-1 w-12 bg-primary rounded-full"></div>
                </div>
                <div className="flex-1 h-px bg-gray-100"></div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                {section.products.map(product => (
                  <div 
                    key={product.id} 
                    onClick={() => openCustomization(product)}
                    className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100 flex flex-col active:scale-95 transition-all group"
                  >
                    <div className="h-44 overflow-hidden bg-gray-50 relative">
                      <img src={product.image} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" alt={product.name} />
                      {product.isBestSeller && (
                        <div className="absolute top-4 left-4 bg-red-500 text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg">
                          FAVORIT
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{product.category}</span>
                      <h3 className="font-bold text-gray-800 text-sm mt-1 line-clamp-2 leading-snug">{product.name}</h3>
                      <div className="mt-auto pt-4 flex items-center justify-between">
                        <span className="font-bold text-primary text-base">Rp {product.price.toLocaleString('id-ID')}</span>
                        <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                          <Plus className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Floating Action Bar */}
        {cart.length > 0 && !isCartOpen && !customizingProduct && (
          <div className="fixed bottom-8 left-4 right-4 z-40 animate-slide-up">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-primary flex items-center justify-between text-white active:scale-[0.98] transition-all p-2 pr-6 rounded-full shadow-[0_15px_30px_rgba(255,126,0,0.4)]"
            >
              <div className="flex items-center gap-3">
                <div className="bg-white/20 w-14 h-14 rounded-full flex items-center justify-center shadow-inner">
                  <ShoppingBag className="w-7 h-7 text-white" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-[11px] font-bold text-white uppercase tracking-wider leading-none mb-1">PESANANMU</span>
                  <span className="font-black text-2xl leading-none">{totalItems} Item</span>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div className="h-10 w-[1px] bg-white/30"></div>
                <div className="text-right">
                  <span className="text-[11px] block font-bold text-white uppercase tracking-wider leading-none mb-1">TOTAL</span>
                  <span className="text-2xl font-black leading-none tracking-tight">Rp {totalAmount.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Customization Modal */}
        {customizingProduct && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in" onClick={() => setCustomizingProduct(null)}></div>
            <div className="bg-white w-full max-w-md rounded-t-[48px] p-8 relative animate-slide-up z-10 flex flex-col max-h-[92vh] shadow-2xl">
              <div className="w-16 h-1.5 bg-gray-100 rounded-full mx-auto mb-8 shrink-0"></div>
              
              <div className="flex items-center justify-between mb-8 shrink-0">
                <h2 className="text-2xl font-black text-gray-800 tracking-tight">Tambah Pesanan</h2>
                <button onClick={() => setCustomizingProduct(null)} className="p-2.5 bg-gray-50 rounded-full text-gray-400"><X className="w-6 h-6" /></button>
              </div>

              <div className="overflow-y-auto no-scrollbar pb-36">
                <div className="flex gap-6 mb-10 items-center px-2">
                  <div className="w-32 h-32 rounded-[32px] overflow-hidden shadow-xl shrink-0 border-4 border-white">
                    <img src={customizingProduct.image} className="w-full h-full object-cover" alt={customizingProduct.name} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-black text-gray-800 leading-tight">{customizingProduct.name}</h3>
                    <p className="text-sm text-gray-500 mt-2">{customizingProduct.description}</p>
                    <div className="mt-3 inline-block bg-primary/5 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {customizingProduct.portion} Pcs
                    </div>
                  </div>
                </div>

                <div className="mb-10 px-2">
                  <h4 className="font-bold text-gray-800 mb-5 text-xs uppercase tracking-widest opacity-40">Saos Tambahan</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {ADDONS.filter(a => a.available).map(addon => {
                      const isSelected = tempAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          onClick={() => setTempAddons(prev => prev.includes(addon.id) ? prev.filter(i => i !== addon.id) : [...prev, addon.id])}
                          className={`p-5 rounded-[32px] border-2 flex flex-col items-center gap-3 text-center transition-all active:scale-95 ${isSelected ? 'border-primary bg-primary/[0.03] text-primary shadow-lg shadow-primary/5' : 'border-gray-100 bg-white text-gray-400'}`}
                        >
                          <div className={`p-2 rounded-full ${isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-300'}`}>
                            {isSelected ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                          </div>
                          <span className="text-sm font-black">{addon.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mx-2 flex flex-col items-center bg-gray-50 rounded-[40px] py-8">
                  <h4 className="font-bold text-gray-400 mb-6 text-[10px] uppercase tracking-widest">JUMLAH PORSI</h4>
                  <div className="flex items-center gap-10">
                    <button onClick={() => setTempQty(Math.max(1, tempQty - 1))} className="w-16 h-16 rounded-[24px] bg-white border border-gray-100 flex items-center justify-center text-primary shadow-sm active:scale-90 transition-transform"><Minus className="w-7 h-7" /></button>
                    <span className="text-4xl font-black text-gray-800 w-12 text-center select-none">{tempQty}</span>
                    <button onClick={() => setTempQty(tempQty + 1)} className="w-16 h-16 rounded-[24px] bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/30 active:scale-90 transition-transform"><Plus className="w-7 h-7" /></button>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 w-full p-8 bg-white border-t border-gray-50 rounded-t-[48px]">
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Subtotal</span>
                    <span className="text-2xl font-black text-gray-800">Rp {currentCustomizationPrice.toLocaleString('id-ID')}</span>
                  </div>
                </div>
                <Button fullWidth onClick={confirmAddToCart} className="py-5 text-lg rounded-[28px]">Konfirmasi</Button>
              </div>
            </div>
          </div>
        )}

        {/* Cart Overlay */}
        {isCartOpen && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in" onClick={() => setIsCartOpen(false)}></div>
            <div className="bg-white w-full max-w-md rounded-t-[48px] p-8 animate-slide-up max-h-[94vh] flex flex-col shadow-2xl relative z-[70]">
              <div className="w-16 h-1.5 bg-gray-100 rounded-full mx-auto mb-8 shrink-0"></div>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-gray-800 tracking-tight">Keranjang</h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2.5 bg-gray-50 rounded-full text-gray-400 active:scale-90 transition-transform"><X className="w-6 h-6" /></button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-6">
                {cart.length === 0 ? (
                  <div className="text-center py-16">
                    <ShoppingBag className="w-16 h-16 text-gray-100 mx-auto mb-4" />
                    <p className="text-gray-400 font-bold">Keranjang kosong</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.cartItemId} className="flex gap-5 items-center bg-gray-50/50 p-4 rounded-3xl border border-gray-100">
                      <img src={item.image} className="w-20 h-20 rounded-2xl object-cover shadow-sm border border-white" alt={item.name} />
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800 text-sm leading-tight">{item.name}</h4>
                        <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase">{item.portion} pcs</p>
                        <div className="font-black text-primary text-sm mt-2">Rp {item.price.toLocaleString('id-ID')}</div>
                      </div>
                      <div className="flex flex-col items-center gap-2 bg-white rounded-2xl p-1.5 shadow-sm border border-gray-100">
                        <button onClick={() => updateCartQty(item.cartItemId, 1)} className="w-7 h-7 rounded-xl bg-primary text-white flex items-center justify-center active:scale-90 transition-transform"><Plus className="w-4 h-4"/></button>
                        <span className="font-black text-xs text-gray-800">{item.quantity}</span>
                        <button onClick={() => updateCartQty(item.cartItemId, -1)} className="w-7 h-7 rounded-xl bg-gray-50 text-gray-400 flex items-center justify-center active:scale-90 transition-transform"><Minus className="w-4 h-4"/></button>
                      </div>
                    </div>
                  ))
                )}

                {cart.length > 0 && (
                  <div className="mt-10">
                    <div className="flex items-center justify-between mb-4 px-2">
                      <h4 className="font-black text-gray-400 text-[10px] uppercase tracking-[0.2em]">Pilih Waktu Antar</h4>
                      <span className="text-[10px] font-bold text-green-500 bg-green-50 px-2 py-0.5 rounded-md">DIANTAR KE KELAS</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {/* Morning Card */}
                      <button 
                        onClick={() => setDeliveryTime(DeliveryTime.MORNING)} 
                        className={`relative flex flex-col items-center p-5 rounded-[32px] border-2 transition-all duration-300 active:scale-95 ${deliveryTime === DeliveryTime.MORNING ? 'border-primary bg-primary/[0.03] shadow-lg shadow-primary/5 ring-4 ring-primary/10' : 'border-gray-100 bg-white text-gray-400'}`}
                      >
                        <div className={`w-12 h-12 rounded-2xl mb-3 flex items-center justify-center ${deliveryTime === DeliveryTime.MORNING ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-gray-100 text-gray-400'}`}>
                          <Sun className="w-6 h-6" />
                        </div>
                        <span className={`text-sm font-black mb-1 ${deliveryTime === DeliveryTime.MORNING ? 'text-gray-800' : 'text-gray-400'}`}>Pagi</span>
                        <div className={`text-[10px] font-bold px-3 py-1 rounded-full ${deliveryTime === DeliveryTime.MORNING ? 'bg-primary/20 text-primary' : 'bg-gray-50 text-gray-300'}`}>09:45 WIB</div>
                        
                        {deliveryTime === DeliveryTime.MORNING && (
                          <div className="absolute -top-2 -right-2 bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>

                      {/* Lunch Card */}
                      <button 
                        onClick={() => setDeliveryTime(DeliveryTime.LUNCH)} 
                        className={`relative flex flex-col items-center p-5 rounded-[32px] border-2 transition-all duration-300 active:scale-95 ${deliveryTime === DeliveryTime.LUNCH ? 'border-primary bg-primary/[0.03] shadow-lg shadow-primary/5 ring-4 ring-primary/10' : 'border-gray-100 bg-white text-gray-400'}`}
                      >
                        <div className={`w-12 h-12 rounded-2xl mb-3 flex items-center justify-center ${deliveryTime === DeliveryTime.LUNCH ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-gray-100 text-gray-400'}`}>
                          <Clock className="w-6 h-6" />
                        </div>
                        <span className={`text-sm font-black mb-1 ${deliveryTime === DeliveryTime.LUNCH ? 'text-gray-800' : 'text-gray-400'}`}>Siang</span>
                        <div className={`text-[10px] font-bold px-3 py-1 rounded-full ${deliveryTime === DeliveryTime.LUNCH ? 'bg-primary/20 text-primary' : 'bg-gray-50 text-gray-300'}`}>12:00 WIB</div>
                        
                        {deliveryTime === DeliveryTime.LUNCH && (
                          <div className="absolute -top-2 -right-2 bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-gray-100 pt-8 mt-4 bg-white">
                  <div className="flex justify-between items-end mb-8">
                    <div>
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Total Belanja</span>
                      <button onClick={() => { if(confirm("Hapus semua pesanan?")) setCart([]) }} className="text-[10px] font-bold text-red-500 flex items-center gap-1 active:scale-90 transition-transform"><Trash2 className="w-3 h-3" /> Hapus Semua</button>
                    </div>
                    <span className="text-3xl font-black text-gray-800">Rp {totalAmount.toLocaleString('id-ID')}</span>
                  </div>
                  <Button fullWidth onClick={handleCheckout} className={`py-5 text-lg rounded-[28px] shadow-2xl transition-all ${deliveryTime ? 'bg-green-600 shadow-green-200' : 'opacity-50 grayscale cursor-not-allowed'}`} icon={<Send className="w-5 h-5" />}>
                    {deliveryTime ? 'Pesan Sekarang' : 'Pilih Waktu Antar'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}