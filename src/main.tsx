/// <reference types="vite/client" />
import { createRoot } from "react-dom/client";
import {
  createContext, useContext, useState, useCallback, useMemo,
  ReactNode, useEffect,
} from "react";
import {
  HashRouter, Route, Routes, Link, useNavigate,
  useParams, useSearchParams, useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star, ShoppingCart, Heart, ArrowLeft, ArrowRight, Check, Truck, Shield,
  Gift, Search, Menu, X, Filter, SlidersHorizontal, Minus, Plus, Trash2,
  ShoppingBag, Mail, Phone, MapPin, Send, CreditCard, Smartphone, Banknote,
  Sparkles, Globe,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import "./index.css";

import teddyBear from "./assets/toys/teddy-bear.png";
import toyCar from "./assets/toys/toy-car.png";
import buildingBlocks from "./assets/toys/building-blocks.png";
import puzzle from "./assets/toys/puzzle.png";
import doll from "./assets/toys/doll.png";
import robot from "./assets/toys/robot.png";
import dinosaur from "./assets/toys/dinosaur.png";
import heroBanner from "./assets/hero-banner.jpg";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Product {
  id: string; name: string; price: number; originalPrice?: number;
  image: string; category: string; ageRange: string; rating: number;
  reviews: number; description: string; features: string[];
  inStock: boolean; badge?: string;
}

const products: Product[] = [
  { id: "1", name: "Cuddly Teddy Bear", price: 24.99, originalPrice: 34.99, image: teddyBear, category: "Plush Toys", ageRange: "0-3", rating: 4.8, reviews: 234, description: "The softest, most huggable teddy bear your little one will ever meet! Made with premium plush fabric and filled with hypoallergenic stuffing.", features: ["Ultra-soft plush", "Hypoallergenic", "Machine washable", "Safety certified"], inStock: true, badge: "Best Seller" },
  { id: "2", name: "Turbo Race Car", price: 19.99, image: toyCar, category: "Vehicles", ageRange: "4-7", rating: 4.6, reviews: 187, description: "Zoom around with this super-fast turbo race car! Features realistic engine sounds and LED headlights.", features: ["LED headlights", "Sound effects", "Durable ABS plastic", "Pull-back action"], inStock: true },
  { id: "3", name: "Rainbow Building Blocks", price: 29.99, originalPrice: 39.99, image: buildingBlocks, category: "Building", ageRange: "4-7", rating: 4.9, reviews: 412, description: "100-piece wooden building block set in vibrant rainbow colors. Encourages creativity and spatial thinking!", features: ["100 pieces", "Natural wood", "Non-toxic paint", "Storage bag included"], inStock: true, badge: "Top Rated" },
  { id: "4", name: "Fun Jigsaw Puzzle", price: 14.99, image: puzzle, category: "Puzzles", ageRange: "4-7", rating: 4.5, reviews: 156, description: "A colorful 48-piece jigsaw puzzle featuring a fun animal kingdom scene. Perfect for developing problem-solving skills!", features: ["48 pieces", "Thick cardboard", "Vivid colors", "Reference poster included"], inStock: true },
  { id: "5", name: "Princess Dream Doll", price: 34.99, originalPrice: 44.99, image: doll, category: "Dolls", ageRange: "4-7", rating: 4.7, reviews: 298, description: "A beautiful princess doll with a stunning golden gown and tiara. Includes brush and accessories for styling!", features: ["Poseable joints", "Brushable hair", "Accessories included", "Detailed outfit"], inStock: true, badge: "20% Off" },
  { id: "6", name: "Smart Robot Buddy", price: 49.99, image: robot, category: "STEM", ageRange: "8-12", rating: 4.8, reviews: 189, description: "An interactive robot that teaches coding basics through fun games and challenges. Voice-activated with LED expressions!", features: ["Voice activated", "Coding games", "LED display", "Rechargeable battery"], inStock: true, badge: "New" },
  { id: "7", name: "Dino Plush Rex", price: 22.99, image: dinosaur, category: "Plush Toys", ageRange: "0-3", rating: 4.6, reviews: 167, description: "A friendly green T-Rex plush that roars softly when squeezed! Super soft and cuddly for dino-loving kids.", features: ["Squeezable roar", "Ultra-soft fabric", "Embroidered eyes", "Child-safe"], inStock: true },
  { id: "8", name: "Mega Block Tower", price: 39.99, image: buildingBlocks, category: "Building", ageRange: "8-12", rating: 4.7, reviews: 203, description: "Advanced 250-piece building set for creative architects. Build towers, castles, and more!", features: ["250 pieces", "Compatible with major brands", "Instruction booklet", "Storage box"], inStock: true },
];

const categories = [
  { name: "Plush Toys", icon: "🧸" }, { name: "Vehicles", icon: "🚗" },
  { name: "Building", icon: "🧱" }, { name: "Puzzles", icon: "🧩" },
  { name: "Dolls", icon: "👸" }, { name: "STEM", icon: "🤖" },
];

const customerReviews = [
  { name: "Sarah M.", rating: 5, text: "My daughter absolutely LOVES her teddy bear! It's so soft and cuddly. Best gift ever!", avatar: "👩" },
  { name: "David K.", rating: 5, text: "The building blocks are incredible quality. My son plays with them every single day!", avatar: "👨" },
  { name: "Lisa T.", rating: 4, text: "Fast shipping and the robot toy exceeded our expectations. Highly recommend!", avatar: "👩‍🦰" },
  { name: "James R.", rating: 5, text: "Great prices and amazing selection. This is now our go-to toy store!", avatar: "👨‍🦱" },
];

interface CartItem { product: Product; quantity: number; }
interface CartContextType {
  items: CartItem[]; addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void; totalItems: number; totalPrice: number;
  wishlist: string[]; toggleWishlist: (productId: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const addToCart = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) return prev.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
    toast.success(`${product.name} added to cart! 🛒`);
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
    toast.info("Item removed from cart");
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) { setItems((prev) => prev.filter((i) => i.product.id !== productId)); return; }
    setItems((prev) => prev.map((i) => i.product.id === productId ? { ...i, quantity } : i));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) { toast.info("Removed from wishlist 💔"); return prev.filter((id) => id !== productId); }
      toast.success("Added to wishlist ❤️"); return [...prev, productId];
    });
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, wishlist, toggleWishlist }}>
      {children}
    </CartContext.Provider>
  );
}

function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}

function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const isWished = wishlist.includes(product.id);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, type: "spring", stiffness: 200 }}
      whileHover={{ y: -8, scale: 1.03 }}
      className="bg-card rounded-bubble overflow-hidden shadow-toy hover:shadow-toy-hover transition-shadow duration-300 group relative border-[2px] border-transparent hover:border-primary/20"
    >
      {product.badge && <span className="absolute top-4 left-4 z-10 bg-accent text-accent-foreground font-body font-bold text-xs px-3 py-1.5 rounded-full">{product.badge}</span>}
      <button onClick={() => toggleWishlist(product.id)} className="absolute top-4 right-4 z-10 bg-card/80 backdrop-blur-sm rounded-full p-2 hover:scale-110 active:scale-90 transition-transform">
        <Heart className={`w-4 h-4 transition-colors ${isWished ? "fill-accent text-accent" : "text-muted-foreground"}`} />
      </button>
      <Link to={`/product/${product.id}`}>
        <div className="bg-muted/50 p-6 flex items-center justify-center h-52 overflow-hidden">
          <img src={product.image} alt={product.name} className="h-full w-auto object-contain group-hover:scale-110 transition-transform duration-500" />
        </div>
      </Link>
      <div className="p-4 space-y-2">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-display text-lg font-semibold text-foreground hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? "fill-secondary text-secondary" : "text-muted"}`} />)}
          <span className="text-xs font-body text-muted-foreground ml-1">({product.reviews})</span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-bold text-primary">${product.price}</span>
            {product.originalPrice && <span className="font-body text-sm text-muted-foreground line-through">${product.originalPrice}</span>}
          </div>
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => addToCart(product)} className="bg-accent text-accent-foreground rounded-full p-2.5 hover:scale-110 transition-transform shadow-candy">
            <ShoppingCart className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

function Navbar() {
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) { navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`); setSearchQuery(""); }
  };
  const navLinks = [{ to: "/", label: "Home" }, { to: "/shop", label: "Shop" }, { to: "/about", label: "About" }, { to: "/contact", label: "Contact" }];
  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md shadow-toy border-b-[3px] border-primary/20">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="text-3xl">🧸</span>
          <span className="font-display text-2xl font-bold text-foreground">Toy<span className="text-primary">Box</span></span>
        </Link>
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search for toys..." className="w-full rounded-full border-[2px] border-primary/30 bg-background px-5 py-2.5 pr-12 font-body text-sm focus:outline-none focus:border-primary transition-colors" />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary rounded-full p-2 text-primary-foreground hover:scale-105 active:scale-95 transition-transform"><Search className="w-4 h-4" /></button>
          </div>
        </form>
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => <Link key={link.to} to={link.to} className="font-body font-semibold text-foreground/80 hover:text-primary transition-colors">{link.label}</Link>)}
        </div>
        <div className="flex items-center gap-3">
          <Link to="/shop" className="hidden md:block"><Heart className="w-5 h-5 text-accent hover:scale-110 transition-transform cursor-pointer" /></Link>
          <Link to="/cart" className="relative">
            <motion.div key={totalItems} animate={totalItems > 0 ? { scale: [1, 1.3, 1] } : {}} transition={{ duration: 0.3, type: "spring" }}>
              <ShoppingCart className="w-6 h-6 text-foreground hover:text-primary transition-colors" />
            </motion.div>
            {totalItems > 0 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{totalItems}</motion.span>}
          </Link>
          <button className="md:hidden text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden overflow-hidden bg-card border-t-2 border-primary/10">
            <div className="px-4 py-4 space-y-3">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search for toys..." className="w-full rounded-full border-[2px] border-primary/30 bg-background px-5 py-2.5 pr-12 font-body text-sm focus:outline-none focus:border-primary" />
                  <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary rounded-full p-2 text-primary-foreground"><Search className="w-4 h-4" /></button>
                </div>
              </form>
              {navLinks.map((link) => <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className="block font-body font-semibold text-foreground/80 hover:text-primary py-2">{link.label}</Link>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-foreground text-background/90 mt-16">
      <div className="container mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4"><span className="text-3xl">🧸</span><span className="font-display text-2xl font-bold">Toy<span className="text-primary">Box</span></span></div>
          <p className="font-body text-sm opacity-80">Bringing joy to every child with safe, fun, and educational toys since 2020.</p>
        </div>
        <div>
          <h4 className="font-display text-lg font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 font-body text-sm opacity-80">
            <li><Link to="/shop" className="hover:text-primary transition-colors">Shop All</Link></li>
            <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
            <li><Link to="/cart" className="hover:text-primary transition-colors">Cart</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-lg font-semibold mb-4">Categories</h4>
          <ul className="space-y-2 font-body text-sm opacity-80">
            <li><Link to="/shop?category=Plush+Toys" className="hover:text-primary transition-colors">Plush Toys</Link></li>
            <li><Link to="/shop?category=Vehicles" className="hover:text-primary transition-colors">Vehicles</Link></li>
            <li><Link to="/shop?category=Building" className="hover:text-primary transition-colors">Building</Link></li>
            <li><Link to="/shop?category=STEM" className="hover:text-primary transition-colors">STEM Toys</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-lg font-semibold mb-4">Stay Connected</h4>
          <p className="font-body text-sm opacity-80 mb-3">Get the latest toy arrivals and deals!</p>
          <div className="flex gap-2">
            <input type="email" placeholder="Your email" className="flex-1 rounded-full bg-background/10 border-2 border-background/20 px-4 py-2 text-sm font-body placeholder:text-background/40 focus:outline-none focus:border-primary" />
            <button className="bg-primary text-primary-foreground rounded-full px-4 py-2 font-body font-semibold text-sm hover:scale-105 active:scale-95 transition-transform">Join</button>
          </div>
          <div className="flex gap-4 mt-4 text-2xl">
            <span className="cursor-pointer hover:scale-110 transition-transform">📘</span>
            <span className="cursor-pointer hover:scale-110 transition-transform">📸</span>
            <span className="cursor-pointer hover:scale-110 transition-transform">🐦</span>
            <span className="cursor-pointer hover:scale-110 transition-transform">▶️</span>
          </div>
        </div>
      </div>
      <div className="border-t border-background/10 py-4 text-center font-body text-xs opacity-60">© 2026 ToyBox. All rights reserved. Made with ❤️ for kids everywhere.</div>
    </footer>
  );
}

function IndexPage() {
  const featured = products.slice(0, 4);
  const trending = products.slice(4, 8);
  return (
    <div className="space-y-16 pb-8">
      <section className="relative overflow-hidden rounded-b-[3rem]">
        <div className="relative h-[500px] md:h-[550px]">
          <img src={heroBanner} alt="ToyBox - Fun for every child" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="container mx-auto px-4">
              <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", stiffness: 100 }} className="max-w-lg space-y-5">
                <span className="inline-block bg-secondary text-secondary-foreground font-body font-bold text-sm px-4 py-1.5 rounded-full">🎉 Free shipping on orders $50+</span>
                <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-background leading-tight">Where Every Toy Sparks <span className="text-secondary">Joy!</span></h1>
                <p className="font-body text-background/80 text-lg">Discover safe, fun, and educational toys for kids of all ages.</p>
                <div className="flex gap-3 pt-2">
                  <Link to="/shop" className="bg-accent text-accent-foreground font-body font-bold px-8 py-3.5 rounded-full hover:scale-105 active:scale-95 transition-transform shadow-candy inline-flex items-center gap-2">Shop Now <ArrowRight className="w-4 h-4" /></Link>
                  <Link to="/about" className="bg-background/20 backdrop-blur-sm text-background font-body font-semibold px-8 py-3.5 rounded-full border-2 border-background/30 hover:bg-background/30 transition-colors">Learn More</Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{icon:<Truck className="w-6 h-6"/>,title:"Free Shipping",desc:"On orders $50+"},{icon:<Shield className="w-6 h-6"/>,title:"Safe & Certified",desc:"100% child-safe"},{icon:<Gift className="w-6 h-6"/>,title:"Gift Wrapping",desc:"Free gift wrap"},{icon:<Star className="w-6 h-6"/>,title:"Top Quality",desc:"Premium toys only"}].map((item,i)=>(
            <motion.div key={i} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.1}} className="flex items-center gap-3 bg-card rounded-bubble p-4 shadow-toy border-2 border-primary/10">
              <div className="bg-primary/10 text-primary rounded-full p-3">{item.icon}</div>
              <div><p className="font-display font-semibold text-sm">{item.title}</p><p className="font-body text-xs text-muted-foreground">{item.desc}</p></div>
            </motion.div>
          ))}
        </div>
      </section>
      <section className="container mx-auto px-4">
        <h2 className="font-display text-3xl font-bold text-center mb-8">Shop by Category</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat,i)=>(
            <motion.div key={cat.name} initial={{opacity:0,scale:0.8}} whileInView={{opacity:1,scale:1}} viewport={{once:true}} transition={{delay:i*0.08,type:"spring"}}>
              <Link to={`/shop?category=${encodeURIComponent(cat.name)}`} className="flex flex-col items-center gap-2 bg-card rounded-bubble p-5 shadow-toy hover:shadow-toy-hover hover:scale-105 active:scale-95 transition-all border-2 border-transparent hover:border-primary/20">
                <span className="text-4xl">{cat.icon}</span><span className="font-body font-semibold text-sm text-center">{cat.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-3xl font-bold">Featured Toys ⭐</h2>
          <Link to="/shop" className="font-body font-semibold text-primary hover:underline flex items-center gap-1">View All <ArrowRight className="w-4 h-4" /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{featured.map((p,i)=><ProductCard key={p.id} product={p} index={i}/>)}</div>
      </section>
      <section className="container mx-auto px-4">
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-bubble p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-toy">
          <div className="text-center md:text-left">
            <h3 className="font-display text-3xl font-bold text-primary-foreground">🎁 Birthday Special!</h3>
            <p className="font-body text-primary-foreground/80 mt-2 text-lg">Get 25% off on all birthday gift bundles. Use code <strong>BDAY25</strong></p>
          </div>
          <Link to="/shop" className="bg-secondary text-secondary-foreground font-body font-bold px-8 py-3.5 rounded-full hover:scale-105 active:scale-95 transition-transform shadow-sunny shrink-0">Shop Birthday Gifts 🎂</Link>
        </div>
      </section>
      <section className="container mx-auto px-4">
        <h2 className="font-display text-3xl font-bold text-center mb-8">Trending Now 🔥</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{trending.map((p,i)=><ProductCard key={p.id} product={p} index={i}/>)}</div>
      </section>
      <section className="container mx-auto px-4">
        <h2 className="font-display text-3xl font-bold text-center mb-8">Happy Parents Say 💬</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {customerReviews.map((review,i)=>(
            <motion.div key={i} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.1}} className="bg-card rounded-bubble p-6 shadow-toy border-2 border-primary/10">
              <div className="flex items-center gap-3 mb-3"><span className="text-3xl">{review.avatar}</span><div><p className="font-display font-semibold">{review.name}</p><div className="flex gap-0.5">{Array.from({length:review.rating}).map((_,j)=><Star key={j} className="w-3 h-3 fill-secondary text-secondary"/>)}</div></div></div>
              <p className="font-body text-sm text-muted-foreground">"{review.text}"</p>
            </motion.div>
          ))}
        </div>
      </section>
      <section className="container mx-auto px-4">
        <div className="bg-secondary/20 rounded-bubble p-8 md:p-12 text-center border-2 border-secondary/30">
          <h3 className="font-display text-3xl font-bold mb-2">Join the ToyBox Family! 📬</h3>
          <p className="font-body text-muted-foreground mb-6 max-w-md mx-auto">Subscribe for exclusive deals, new arrivals, and fun toy tips delivered to your inbox.</p>
          <div className="flex gap-3 max-w-md mx-auto">
            <input type="email" placeholder="Enter your email" className="flex-1 rounded-full border-2 border-secondary/40 bg-card px-5 py-3 font-body focus:outline-none focus:border-primary" />
            <button className="bg-accent text-accent-foreground font-body font-bold px-6 py-3 rounded-full hover:scale-105 active:scale-95 transition-transform shadow-candy">Subscribe</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ShopPage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const searchQuery = searchParams.get("search") || "";
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedAge, setSelectedAge] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);
  const filtered = useMemo(() => {
    let result = [...products];
    if (searchQuery) { const q = searchQuery.toLowerCase(); result = result.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)); }
    if (selectedCategory) result = result.filter((p) => p.category === selectedCategory);
    if (selectedAge) result = result.filter((p) => p.ageRange === selectedAge);
    switch (sortBy) {
      case "price-low": result.sort((a,b)=>a.price-b.price); break;
      case "price-high": result.sort((a,b)=>b.price-a.price); break;
      case "rating": result.sort((a,b)=>b.rating-a.rating); break;
      case "newest": result.reverse(); break;
    }
    return result;
  }, [selectedCategory, selectedAge, sortBy, searchQuery]);
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">{searchQuery ? `Results for "${searchQuery}"` : "All Toys"} 🎯</h1>
          <p className="font-body text-muted-foreground">{filtered.length} toys found</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={()=>setShowFilters(!showFilters)} className="md:hidden flex items-center gap-2 bg-card rounded-full px-4 py-2 border-2 border-primary/20 font-body font-semibold text-sm"><Filter className="w-4 h-4"/> Filters</button>
          <select value={sortBy} onChange={(e)=>setSortBy(e.target.value)} className="bg-card rounded-full px-4 py-2.5 border-2 border-primary/20 font-body text-sm focus:outline-none focus:border-primary">
            <option value="popular">Most Popular</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="rating">Top Rated</option><option value="newest">Newest</option>
          </select>
        </div>
      </div>
      <div className="flex gap-8">
        <aside className={`${showFilters?"block":"hidden"} md:block w-full md:w-56 shrink-0 space-y-6`}>
          <div className="bg-card rounded-bubble p-5 shadow-toy border-2 border-primary/10">
            <h3 className="font-display font-semibold mb-3 flex items-center gap-2"><SlidersHorizontal className="w-4 h-4"/> Category</h3>
            <div className="space-y-2">
              <button onClick={()=>setSelectedCategory("")} className={`block w-full text-left font-body text-sm px-3 py-2 rounded-lg transition-colors ${!selectedCategory?"bg-primary/10 text-primary font-semibold":"hover:bg-muted"}`}>All Categories</button>
              {categories.map((cat)=>(<button key={cat.name} onClick={()=>setSelectedCategory(cat.name)} className={`block w-full text-left font-body text-sm px-3 py-2 rounded-lg transition-colors ${selectedCategory===cat.name?"bg-primary/10 text-primary font-semibold":"hover:bg-muted"}`}>{cat.icon} {cat.name}</button>))}
            </div>
          </div>
          <div className="bg-card rounded-bubble p-5 shadow-toy border-2 border-primary/10">
            <h3 className="font-display font-semibold mb-3">Age Group</h3>
            <div className="space-y-2">
              <button onClick={()=>setSelectedAge("")} className={`block w-full text-left font-body text-sm px-3 py-2 rounded-lg transition-colors ${!selectedAge?"bg-primary/10 text-primary font-semibold":"hover:bg-muted"}`}>All Ages</button>
              {["0-3","4-7","8-12"].map((age)=>(<button key={age} onClick={()=>setSelectedAge(age)} className={`block w-full text-left font-body text-sm px-3 py-2 rounded-lg transition-colors ${selectedAge===age?"bg-primary/10 text-primary font-semibold":"hover:bg-muted"}`}>{age} years</button>))}
            </div>
          </div>
        </aside>
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div key={`${selectedCategory}-${selectedAge}-${sortBy}-${searchQuery}`} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p,i)=><ProductCard key={p.id} product={p} index={i}/>)}
            </motion.div>
          </AnimatePresence>
          {filtered.length===0&&<div className="text-center py-20"><span className="text-6xl mb-4 block">🔍</span><h3 className="font-display text-xl font-semibold">No toys found</h3><p className="font-body text-muted-foreground">Try adjusting your filters</p></div>}
        </div>
      </div>
    </div>
  );
}

function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const product = products.find((p) => p.id === id);
  if (!product) return (<div className="container mx-auto px-4 py-20 text-center"><span className="text-6xl block mb-4">😕</span><h2 className="font-display text-2xl font-bold">Toy not found</h2><Link to="/shop" className="font-body text-primary hover:underline mt-4 inline-block">Back to Shop</Link></div>);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const isWished = wishlist.includes(product.id);
  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      <Link to="/shop" className="inline-flex items-center gap-2 font-body font-semibold text-muted-foreground hover:text-primary transition-colors"><ArrowLeft className="w-4 h-4"/> Back to Shop</Link>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <motion.div initial={{opacity:0,x:-30}} animate={{opacity:1,x:0}} className="bg-muted/50 rounded-bubble p-8 flex items-center justify-center border-2 border-primary/10">
          <img src={product.image} alt={product.name} className="max-h-96 w-auto object-contain"/>
        </motion.div>
        <motion.div initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} className="space-y-5">
          {product.badge&&<span className="inline-block bg-accent text-accent-foreground font-body font-bold text-xs px-3 py-1.5 rounded-full">{product.badge}</span>}
          <h1 className="font-display text-3xl md:text-4xl font-bold">{product.name}</h1>
          <div className="flex items-center gap-2">
            <div className="flex">{Array.from({length:5}).map((_,i)=><Star key={i} className={`w-5 h-5 ${i<Math.floor(product.rating)?"fill-secondary text-secondary":"text-muted"}`}/>)}</div>
            <span className="font-body text-sm text-muted-foreground">{product.rating} ({product.reviews} reviews)</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display text-4xl font-bold text-primary">${product.price}</span>
            {product.originalPrice&&<span className="font-body text-lg text-muted-foreground line-through">${product.originalPrice}</span>}
            {product.originalPrice&&<span className="bg-success text-success-foreground font-body font-bold text-xs px-3 py-1 rounded-full">Save ${(product.originalPrice-product.price).toFixed(2)}</span>}
          </div>
          <p className="font-body text-muted-foreground leading-relaxed">{product.description}</p>
          <div className="space-y-2"><p className="font-display font-semibold">Features:</p><ul className="space-y-1">{product.features.map((f)=><li key={f} className="flex items-center gap-2 font-body text-sm"><Check className="w-4 h-4 text-success"/> {f}</li>)}</ul></div>
          <div className="flex items-center gap-3 font-body text-sm">
            <span className="bg-muted px-3 py-1.5 rounded-full">Ages: {product.ageRange} yrs</span>
            <span className="bg-muted px-3 py-1.5 rounded-full">{product.category}</span>
          </div>
          <div className="flex gap-3 pt-4">
            <motion.button whileTap={{scale:0.9}} onClick={()=>addToCart(product)} className="flex-1 bg-accent text-accent-foreground font-body font-bold py-4 rounded-full hover:scale-[1.02] transition-transform shadow-candy flex items-center justify-center gap-2"><ShoppingCart className="w-5 h-5"/> Add to Cart</motion.button>
            <motion.button whileTap={{scale:0.9}} onClick={()=>toggleWishlist(product.id)} className={`px-5 py-4 rounded-full border-2 transition-all ${isWished?"bg-accent/10 border-accent text-accent":"border-primary/20 hover:border-accent"}`}><Heart className={`w-5 h-5 ${isWished?"fill-accent":""}`}/></motion.button>
          </div>
        </motion.div>
      </div>
      {related.length>0&&<section><h2 className="font-display text-2xl font-bold mb-6">You May Also Like 💡</h2><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{related.map((p,i)=><ProductCard key={p.id} product={p} index={i}/>)}</div></section>}
    </div>
  );
}

function CartPage() {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();
  if (items.length===0) return (<div className="container mx-auto px-4 py-20 text-center space-y-4"><span className="text-7xl block">🛒</span><h2 className="font-display text-3xl font-bold">Your cart is empty!</h2><p className="font-body text-muted-foreground">Let's fill it with some awesome toys!</p><Link to="/shop" className="inline-flex items-center gap-2 bg-accent text-accent-foreground font-body font-bold px-8 py-3.5 rounded-full hover:scale-105 active:scale-95 transition-transform shadow-candy mt-4"><ShoppingBag className="w-5 h-5"/> Start Shopping</Link></div>);
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link to="/shop" className="inline-flex items-center gap-2 font-body font-semibold text-muted-foreground hover:text-primary transition-colors mb-6"><ArrowLeft className="w-4 h-4"/> Continue Shopping</Link>
      <h1 className="font-display text-3xl font-bold mb-8">Your Cart 🛒</h1>
      <div className="space-y-4">
        <AnimatePresence>
          {items.map((item)=>(
            <motion.div key={item.product.id} layout initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:20}} className="bg-card rounded-bubble p-4 md:p-6 shadow-toy border-2 border-primary/10 flex flex-col sm:flex-row items-center gap-4">
              <Link to={`/product/${item.product.id}`} className="shrink-0"><div className="bg-muted/50 rounded-lg p-3 w-24 h-24 flex items-center justify-center"><img src={item.product.image} alt={item.product.name} className="h-full w-auto object-contain"/></div></Link>
              <div className="flex-1 text-center sm:text-left"><h3 className="font-display font-semibold">{item.product.name}</h3><p className="font-body text-sm text-muted-foreground">{item.product.category}</p></div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-muted rounded-full px-3 py-1.5">
                  <button onClick={()=>updateQuantity(item.product.id,item.quantity-1)} className="text-foreground hover:text-accent transition-colors"><Minus className="w-4 h-4"/></button>
                  <span className="font-body font-bold w-6 text-center">{item.quantity}</span>
                  <button onClick={()=>updateQuantity(item.product.id,item.quantity+1)} className="text-foreground hover:text-primary transition-colors"><Plus className="w-4 h-4"/></button>
                </div>
                <span className="font-display font-bold text-lg text-primary w-20 text-right">${(item.product.price*item.quantity).toFixed(2)}</span>
                <button onClick={()=>removeFromCart(item.product.id)} className="text-destructive hover:scale-110 active:scale-90 transition-transform"><Trash2 className="w-5 h-5"/></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="bg-card rounded-bubble p-6 md:p-8 shadow-toy border-2 border-primary/10 mt-8 space-y-4">
        <div className="flex justify-between font-body"><span className="text-muted-foreground">Subtotal</span><span className="font-semibold">${totalPrice.toFixed(2)}</span></div>
        <div className="flex justify-between font-body"><span className="text-muted-foreground">Shipping</span><span className="font-semibold text-success">{totalPrice>=50?"Free!":"$5.99"}</span></div>
        <div className="border-t-2 border-primary/10 pt-4 flex justify-between"><span className="font-display text-xl font-bold">Total</span><span className="font-display text-2xl font-bold text-primary">${(totalPrice+(totalPrice>=50?0:5.99)).toFixed(2)}</span></div>
        <Link to="/checkout" className="block w-full bg-accent text-accent-foreground font-body font-bold py-4 rounded-full text-center hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-candy text-lg">Proceed to Checkout 🎉</Link>
      </div>
    </div>
  );
}

function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState("card");
  const handleOrder = (e: React.FormEvent) => { e.preventDefault(); toast.success("Order placed successfully! 🎉🧸"); clearCart(); navigate("/"); };
  if (items.length===0) return (<div className="container mx-auto px-4 py-20 text-center"><h2 className="font-display text-2xl font-bold">Nothing to checkout</h2><Link to="/shop" className="font-body text-primary hover:underline mt-4 inline-block">Go Shopping</Link></div>);
  const shipping = totalPrice>=50?0:5.99;
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link to="/cart" className="inline-flex items-center gap-2 font-body font-semibold text-muted-foreground hover:text-primary transition-colors mb-6"><ArrowLeft className="w-4 h-4"/> Back to Cart</Link>
      <h1 className="font-display text-3xl font-bold mb-8">Checkout 🛍️</h1>
      <form onSubmit={handleOrder} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-card rounded-bubble p-6 shadow-toy border-2 border-primary/10 space-y-4">
            <h3 className="font-display text-xl font-semibold">Shipping Details</h3>
            {[{label:"Full Name",type:"text",placeholder:"John Doe"},{label:"Email",type:"email",placeholder:"john@example.com"},{label:"Phone",type:"tel",placeholder:"+1 234 567 8900"},{label:"Address",type:"text",placeholder:"123 Toy Street"},{label:"City",type:"text",placeholder:"Funtown"},{label:"Zip Code",type:"text",placeholder:"12345"}].map((field)=>(
              <div key={field.label}><label className="font-body font-semibold text-sm block mb-1">{field.label}</label><input required type={field.type} placeholder={field.placeholder} className="w-full rounded-lg border-2 border-primary/20 bg-background px-4 py-3 font-body text-sm focus:outline-none focus:border-primary transition-colors"/></div>
            ))}
          </div>
          <div className="bg-card rounded-bubble p-6 shadow-toy border-2 border-primary/10 space-y-4">
            <h3 className="font-display text-xl font-semibold">Payment Method</h3>
            {[{id:"card",label:"Credit/Debit Card",icon:<CreditCard className="w-5 h-5"/>},{id:"upi",label:"UPI",icon:<Smartphone className="w-5 h-5"/>},{id:"cod",label:"Cash on Delivery",icon:<Banknote className="w-5 h-5"/>}].map((opt)=>(
              <label key={opt.id} className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${payment===opt.id?"border-primary bg-primary/5":"border-primary/10 hover:border-primary/30"}`}>
                <input type="radio" name="payment" value={opt.id} checked={payment===opt.id} onChange={()=>setPayment(opt.id)} className="accent-[hsl(var(--primary))]"/>{opt.icon}<span className="font-body font-semibold">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <div className="bg-card rounded-bubble p-6 shadow-toy border-2 border-primary/10 space-y-4 sticky top-24">
            <h3 className="font-display text-xl font-semibold">Order Summary</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {items.map((item)=>(
                <div key={item.product.id} className="flex items-center gap-3">
                  <div className="bg-muted/50 rounded-lg p-2 w-14 h-14 shrink-0 flex items-center justify-center"><img src={item.product.image} alt={item.product.name} className="h-full w-auto object-contain"/></div>
                  <div className="flex-1 min-w-0"><p className="font-body font-semibold text-sm truncate">{item.product.name}</p><p className="font-body text-xs text-muted-foreground">Qty: {item.quantity}</p></div>
                  <span className="font-display font-bold text-sm">${(item.product.price*item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t-2 border-primary/10 pt-4 space-y-2">
              <div className="flex justify-between font-body text-sm"><span className="text-muted-foreground">Subtotal</span><span>${totalPrice.toFixed(2)}</span></div>
              <div className="flex justify-between font-body text-sm"><span className="text-muted-foreground">Shipping</span><span className="text-success">{shipping===0?"Free":`$${shipping}`}</span></div>
              <div className="flex justify-between font-display text-lg font-bold pt-2 border-t-2 border-primary/10"><span>Total</span><span className="text-primary">${(totalPrice+shipping).toFixed(2)}</span></div>
            </div>
            <button type="submit" className="w-full bg-accent text-accent-foreground font-body font-bold py-4 rounded-full hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-candy text-lg">Place Order 🎁</button>
          </div>
        </div>
      </form>
    </div>
  );
}

function AboutPage() {
  const values = [
    {icon:<Shield className="w-8 h-8"/>,title:"Safety First",desc:"Every toy meets strict safety standards and is tested for children of all ages.",color:"text-primary"},
    {icon:<Sparkles className="w-8 h-8"/>,title:"Spark Creativity",desc:"We curate toys that encourage imagination, learning, and creative play.",color:"text-secondary"},
    {icon:<Heart className="w-8 h-8"/>,title:"Made with Love",desc:"From selection to delivery, every step is handled with care and passion.",color:"text-accent"},
    {icon:<Globe className="w-8 h-8"/>,title:"Eco-Friendly",desc:"We prioritize sustainable materials and eco-conscious packaging.",color:"text-success"},
  ];
  return (
    <div className="container mx-auto px-4 py-12 space-y-16">
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="text-center max-w-2xl mx-auto">
        <h1 className="font-display text-4xl font-bold mb-4">About ToyBox 🧸</h1>
        <p className="font-body text-lg text-muted-foreground leading-relaxed">ToyBox was born from a simple idea: every child deserves toys that are safe, fun, and spark their imagination. We're parents, educators, and dreamers who believe that play is the most important work of childhood.</p>
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {values.map((v,i)=>(<motion.div key={v.title} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.1}} className="bg-card rounded-bubble p-6 shadow-toy border-2 border-primary/10 text-center space-y-3"><div className={`${v.color} mx-auto`}>{v.icon}</div><h3 className="font-display text-lg font-semibold">{v.title}</h3><p className="font-body text-sm text-muted-foreground">{v.desc}</p></motion.div>))}
      </div>
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-bubble p-10 text-center text-primary-foreground shadow-toy">
        <h2 className="font-display text-3xl font-bold mb-3">Our Mission</h2>
        <p className="font-body text-lg opacity-90 max-w-xl mx-auto">To provide the world's best selection of safe, educational, and fun toys that inspire children to dream big and play bigger. 🌟</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {[{num:"50K+",label:"Happy Customers"},{num:"1000+",label:"Toys Available"},{num:"50+",label:"Brands"},{num:"4.9⭐",label:"Average Rating"}].map((stat,i)=>(
          <motion.div key={stat.label} initial={{opacity:0,scale:0.9}} whileInView={{opacity:1,scale:1}} viewport={{once:true}} transition={{delay:i*0.1}} className="bg-card rounded-bubble p-6 shadow-toy border-2 border-primary/10">
            <p className="font-display text-3xl font-bold text-primary">{stat.num}</p><p className="font-body text-sm text-muted-foreground mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ContactPage() {
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); toast.success("Message sent! We'll get back to you soon 📬"); };
  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="text-center">
        <h1 className="font-display text-4xl font-bold mb-3">Contact Us 💌</h1>
        <p className="font-body text-lg text-muted-foreground">We'd love to hear from you! Drop us a message.</p>
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
        {[{icon:<Phone className="w-6 h-6"/>,title:"Call Us",info:"+1 (555) TOY-SHOP"},{icon:<Mail className="w-6 h-6"/>,title:"Email Us",info:"hello@toybox.com"},{icon:<MapPin className="w-6 h-6"/>,title:"Visit Us",info:"123 Fun Street, Playtown"}].map((item,i)=>(
          <motion.div key={item.title} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.1}} className="bg-card rounded-bubble p-6 shadow-toy border-2 border-primary/10 text-center space-y-3">
            <div className="text-primary mx-auto w-fit">{item.icon}</div><h3 className="font-display font-semibold">{item.title}</h3><p className="font-body text-sm text-muted-foreground">{item.info}</p>
          </motion.div>
        ))}
      </div>
      <div className="max-w-xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-card rounded-bubble p-8 shadow-toy border-2 border-primary/10 space-y-4">
          <h3 className="font-display text-xl font-semibold text-center mb-2">Send a Message</h3>
          {[{label:"Name",type:"text",placeholder:"Your name"},{label:"Email",type:"email",placeholder:"your@email.com"}].map((f)=>(
            <div key={f.label}><label className="font-body font-semibold text-sm block mb-1">{f.label}</label><input required type={f.type} placeholder={f.placeholder} className="w-full rounded-lg border-2 border-primary/20 bg-background px-4 py-3 font-body text-sm focus:outline-none focus:border-primary transition-colors"/></div>
          ))}
          <div><label className="font-body font-semibold text-sm block mb-1">Message</label><textarea required rows={4} placeholder="How can we help?" className="w-full rounded-lg border-2 border-primary/20 bg-background px-4 py-3 font-body text-sm focus:outline-none focus:border-primary transition-colors resize-none"/></div>
          <button type="submit" className="w-full bg-accent text-accent-foreground font-body font-bold py-3.5 rounded-full hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-candy flex items-center justify-center gap-2"><Send className="w-4 h-4"/> Send Message</button>
        </form>
      </div>
    </div>
  );
}

function NotFound() {
  const location = useLocation();
  useEffect(() => { console.error("404 Error:", location.pathname); }, [location.pathname]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="text-primary underline hover:text-primary/90">Return to Home</a>
      </div>
    </div>
  );
}

const queryClient = new QueryClient();
const TooltipProvider = TooltipPrimitive.Provider;

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <CartProvider>
          <HashRouter>
            <Navbar />
            <main className="min-h-screen">
              <Routes>
                <Route path="/" element={<IndexPage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </HashRouter>
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
