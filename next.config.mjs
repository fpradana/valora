export default {...(process.env.VALORA_STANDALONE==='1'?{output:'standalone'}:{}),
poweredByHeader:false,reactStrictMode:true,
async headers(){return [
 {source:'/:path*',headers:[
  {key:'X-Content-Type-Options',value:'nosniff'},
  {key:'X-Frame-Options',value:'DENY'},
  {key:'Referrer-Policy',value:'no-referrer'},
  {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
  {key:'Cross-Origin-Opener-Policy',value:'same-origin'},
  {key:'Cross-Origin-Resource-Policy',value:'same-origin'},
  {key:'X-Permitted-Cross-Domain-Policies',value:'none'},
  {key:'X-Robots-Tag',value:'noindex, nofollow'}]},
 // Unversioned theme bundles: cache briefly, never immutable.
 {source:'/:file(valora-.*\\.css)',headers:[
  {key:'Cache-Control',value:'public, max-age=3600, must-revalidate'}]},
]}};
