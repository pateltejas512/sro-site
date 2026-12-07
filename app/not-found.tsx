import Link from '@/components/SmartLink';

/* Topics and chapters can move when the question bank is re-filed. An old /mcq/… link finds its new home in the
   search index (same topic slug in the same subject), else lands on the subject page — never a dead end. */
const MOVED = `(function(){try{var p=location.pathname,m=p.match(/^\\/mcq\\/([a-z0-9-]+)\\/(?:([a-z0-9-]+)\\/)?(?:([a-z0-9-]+)\\/)?/);if(!m)return;var s=m[1],t=m[3]||'';var go=function(u){if(u&&u!==p)location.replace(u+location.hash)};if(!t){go('/mcq/'+s+'/');return}fetch('/search-index.json').then(function(r){return r.json()}).then(function(a){var pre='/mcq/'+s+'/';var hit=a.find(function(x){return x.k==='Topic'&&x.u.indexOf(pre)===0&&(x.u.slice(-t.length-2)==='/'+t+'/'||x.u.slice(-t.length-1)==='#'+t)});go(hit?hit.u:pre)}).catch(function(){go('/mcq/'+s+'/')})}catch(e){}})();`;

export default function NotFound() {
  return (
    <div className="wrap empty">
      <h1>Page not found</h1>
      <p>This paper or question may have moved.</p>
      <Link className="btn btn-primary" href="/pyq/">Browse all previous papers</Link>
      <script dangerouslySetInnerHTML={{ __html: MOVED }} />
    </div>
  );
}
