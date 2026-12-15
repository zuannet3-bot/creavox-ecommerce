'use client'
import {usePathname,useSearchParams} from 'next/navigation'
import {Home,Search,ShoppingCart,UserRound,LayoutGrid} from 'lucide-react'
import Link from 'next/link'
export function SearchBox(){
 const q=useSearchParams().get('q')||''
 return <form action="/products" className="search"><button aria-label="Cari"><Search size={20}/></button><input key={q} name="q" aria-label="Pencarian" defaultValue={q} maxLength={100} placeholder="Cari kamera, lensa, mikrofon..." type="search"/></form>
}
export function Bottom({count}:{count:number}){
const path=usePathname()
return <nav className="bottomnav">{[['/','Beranda',Home],['/products','Produk',LayoutGrid],['/cart','Keranjang',ShoppingCart],['/profile','Akun',UserRound]].map(([url,name,Icon])=><Link key={String(url)} className={path===url?'text-primary':''} href={String(url)}><span className="relative"><Icon size={21}/>{name==='Keranjang'&&count>0&&<i className="count">{count}</i>}</span>{String(name)}</Link>)}</nav>
}
