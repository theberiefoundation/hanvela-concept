import * as T from 'three';
export const lader = new T.LoadingManager(), laadt = new T.TextureLoader(lader); let scherp = 8; export const zetScherp = n => scherp = n;
const kast = new Map();
export function tex(n, maat = 1, kleur = false) { const k = n + maat; if (kast.has(k)) return kast.get(k); const t = laadt.load('texturen/' + n); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = scherp; if (kleur) t.colorSpace = T.SRGBColorSpace; t.repeat.setScalar(1 / maat); kast.set(k, t); return t; }
const K = (r, g, b) => ({ value: new T.Color(r, g, b) });
export const U = { avond: { value: 0 }, lampen: { value: 0 }, hemelKl: K(.5, .6, .8), zonKl: K(3, 2.8, 2.4), lampKl: K(1, .62, .3), mist: K(.7, .75, .8), zonR: { value: new T.Vector3(0, 1, 0) }, ruis: { value: null }, luchtA: { value: null }, luchtB: { value: null }, draaiA: { value: 0 }, draaiB: { value: 0 }, luchtKracht: { value: 1 } };

export const LUCHT = /* glsl */`
  uniform sampler2D luchtA, luchtB; uniform float draaiA, draaiB, avond, luchtKracht; uniform vec3 mist;
  vec3 lucht( vec3 v, float lod ) {
    float u = atan( v.z, v.x ) / 6.2831853 + .5, h = 1. - acos( clamp( v.y, -.02, 1. ) ) / 1.6353; vec3 c = vec3( 0. );
    if ( avond < 1. ) c += textureLod( luchtA, vec2( u + draaiA, h ), lod ).rgb * vec3( 1.02, 1., .97 ) * ( 1. - avond );
    if ( avond > 0. ) { vec3 b = textureLod( luchtB, vec2( u + draaiB, h ), lod ).rgb; float l = dot( b, vec3( .3, .5, .2 ) ); b = mix( vec3( l ), b, 1.25 ) * mix( vec3( .3, .42, .74 ), vec3( .07, .13, .36 ), smoothstep( .0, .7, v.y ) ); c += b * avond; }
    return mix( c * luchtKracht, mist, smoothstep( .13, -.005, v.y ) * mix( .85, .7, avond ) );
  }`;
const STEEN = /* glsl */`
  float hs( vec3 p ) { p = fract( p * vec3( .1031, .1030, .0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
  vec4 blokken( vec2 m, float rij, float lang, float voeg ) {
    float r = floor( m.y / rij ), fy = m.y - r * rij, P = lang * 3., x = m.x + hs( vec3( r, 7., 3. ) ) * 11.3, c = floor( x / P ), fx = x - c * P;
    float a = lang * ( .72 + .5 * hs( vec3( r, c, 1. ) ) ), b = lang * ( 1.75 + .5 * hs( vec3( r, c, 2. ) ) ), i = fx < a ? 0. : fx < b ? 1. : 2.;
    float dx = min( min( fx, P - fx ), min( abs( fx - a ), abs( fx - b ) ) ), dy = min( fy, rij - fy ), d = min( dx, dy ); vec2 w = fwidth( m ) ; float aa = max( w.x, w.y ) + 1e-4;
    float v = ( 1. - smoothstep( voeg, voeg + aa, d ) ) * min( 1., voeg * 2.2 / aa );
    return vec4( v, hs( vec3( r + 50., c * 3. + i, 5. ) ), hs( vec3( r + 90., c * 3. + i, 9. ) ), d );
  }`;
const SOORT = {
  licht: { kl: `vec4 b = blokken( m, .34, .68, .0035 ); vec3 c = mix( vec3( .29, .292, .295 ), vec3( .245, .248, .254 ), b.y ); c = mix( c, vec3( .32, .32, .32 ), step( .72, b.z ) * .55 ); c *= .96 + .08 * b.z; float nabij = 1. - smoothstep( .008, .05, max( fwidth( m.x ), fwidth( m.y ) ) ), kr = texture2D( ruis, m * 1.9 ).r, kf = texture2D( ruis, m * 7.3 ).g, fy = fract( m.y / .34 ); c *= mix( vec3( 1.035, 1., .958 ), vec3( .968, 1., 1.035 ), b.z ); c *= .91 + .12 * kr + .085 * kf * nabij; c *= 1. - .17 * nabij * ( 1. - smoothstep( .0, .03, b.w ) ); c *= 1. + nabij * ( .075 * smoothstep( .9, .985, fy ) - .06 * ( 1. - smoothstep( .015, .1, fy ) ) ); c *= 1. - .34 * b.x;`, map: 'kalk', maat: 1.9, mix: .5, nk: .9, ruw: .84 }, // koelgrijze natuursteen, zoals op de echte foto
  lagen: { kl: `vec4 b = blokken( m, .34, .68, .0035 ); vec3 c = mix( vec3( .29, .292, .295 ), vec3( .245, .248, .254 ), b.y ); c = mix( c, vec3( .32, .32, .32 ), step( .72, b.z ) * .55 ); c *= .96 + .08 * b.z; float nabij = 1. - smoothstep( .008, .05, max( fwidth( m.x ), fwidth( m.y ) ) ), kr = texture2D( ruis, m * 1.9 ).r, kf = texture2D( ruis, m * 7.3 ).g, fy = fract( m.y / .34 ); c *= mix( vec3( 1.035, 1., .958 ), vec3( .968, 1., 1.035 ), b.z ); c *= .91 + .12 * kr + .085 * kf * nabij; c *= 1. - .17 * nabij * ( 1. - smoothstep( .0, .03, b.w ) ); c *= 1. + nabij * ( .075 * smoothstep( .9, .985, fy ) - .06 * ( 1. - smoothstep( .015, .1, fy ) ) ); c *= 1. - .34 * b.x;`, map: 'kalk', maat: 1.9, mix: .5, nk: .9, ruw: .84 },
  ruw: { kl: `vec4 b = blokken( m + .05 * ( texture2D( ruis, m * .35 ).rg - .5 ), .27, .42, .012 ); vec3 c = mix( vec3( .15, .15, .155 ), vec3( .085, .085, .09 ), b.y ); c *= .82 + .36 * b.z; c = mix( c, vec3( .34, .34, .33 ), b.x * .85 );`, map: 'gravel', maat: 1.3, mix: .45, nk: 1.5, ruw: .95 }, // donkere breuksteen met lichte voegen
  donker: { kl: `vec3 c = vec3( .075, .078, .086 ); c *= .9 + .22 * hs( vec3( floor( m.x / .9 ), floor( m.y / .9 ), 1. ) );`, map: 'kalk', maat: 1.2, mix: .5, nk: .8, ruw: .78 }, // donkergrijze banden en lijsten
  glad: { kl: `vec3 c = vec3( .35, .352, .355 );`, map: 'kalk', maat: 1.5, mix: .5, nk: .4, ruw: .66 },
  rand: { kl: `vec3 c = vec3( .42, .385, .345 ); c *= .88 + .24 * hs( vec3( floor( m.x / .9 ), 2., 6. ) );`, map: 'gravel', maat: 1.2, mix: .4, nk: .5, ruw: .85 },
  dak: { kl: `vec3 c = vec3( .54, .515, .475 );`, map: 'gravel', maat: 1.6, mix: .5, nk: .6, ruw: .95 },
  plein: { kl: `vec4 b = blokken( m, .5, .72, .005 ); vec3 c = mix( vec3( .37, .345, .32 ), vec3( .3, .285, .27 ), b.y ); c *= .9 + .2 * b.z; c *= 1. - .5 * b.x;`, map: 'gravel', maat: 1.4, mix: .4, nk: .55, ruw: .8 },
  kassei: { kl: `vec3 c = vec3( .3, .285, .275 );`, map: 'kassei', maat: 1.7, mix: .85, nk: 1.1, ruw: .82 },
  grond: { kl: `vec3 c = vec3( .44, .39, .33 ); { float ve = smoothstep( 20., 44., length( vP.xz * vec2( 1., .9 ) ) ), n1 = texture2D( ruis, vP.xz * .021 ).r, n2 = texture2D( ruis, vP.zx * .13 ).g; c = mix( c, mix( vec3( .36, .285, .2 ), vec3( .2, .2, .095 ), smoothstep( .5, .68, n1 * .75 + n2 * .25 ) ), ( .55 + .45 * ve ) ); c *= .85 + .3 * n2; }`, map: 'gravel', maat: 2.6, mix: .6, nk: .7, ruw: 1, ver: 1 },
  deur: { kl: `vec3 c = vec3( .25, .088, .036 );`, map: 'hout', maat: 1.1, mix: .8, nk: .5, ruw: .42 },
  kozijn: { kl: `vec3 c = vec3( .02, .02, .022 );`, ruw: .45 }, ijzer: { kl: `vec3 c = vec3( .022, .02, .019 );`, ruw: .45, metaal: .5 }, messing: { kl: `vec3 c = vec3( .62, .43, .19 );`, ruw: .3, metaal: 1 },
  lamp: { kl: `vec3 c = vec3( .75, .7, .62 );`, ruw: .4, gloed: 7 },
  hout: { kl: `float pl = m.y / .14, fp = fract( pl ); vec3 c = mix( vec3( .5, .2, .055 ), vec3( .4, .15, .04 ), hs( vec3( floor( pl ), 3., 1. ) ) ); c *= 1. - .6 * ( 1. - smoothstep( .0, .07, min( fp, 1. - fp ) ) );`, map: 'hout', maat: 1.4, mix: .65, nk: .5, ruw: .55 },
  goud: { kl: `vec3 c = vec3( .83, .6, .22 );`, ruw: .32, metaal: 1, gloed: .55 },
  bord: { kl: `vec3 c = vec3( .55, .5, .4 );`, ruw: .6, gloed: .45 },
  waaier: { kl: `vec2 q = m / .9; float rr = floor( q.y ), xo = mod( rr, 2. ), cx = 2. * floor( ( q.x - xo ) * .5 + .5 ) + xo; vec2 e = q - vec2( cx, rr ); float d = length( e );
    if ( d > 1. ) { rr += 1.; xo = mod( rr, 2. ); cx = 2. * floor( ( q.x - xo ) * .5 + .5 ) + xo; e = q - vec2( cx, rr ); d = length( e ); }
    float ri = floor( d * 8. ), an = atan( e.x, e.y ) * ( ri + .5 ), fa = fract( an ), fd = fract( d * 8. ), aa = ( fwidth( q.x ) + fwidth( q.y ) ) * 8. + .001;
    float vg = max( 1. - smoothstep( .07, .07 + aa, min( fd, 1. - fd ) ), 1. - smoothstep( .06, .06 + aa, min( fa, 1. - fa ) ) ) * min( 1., .35 / aa );
    vec3 c = mix( vec3( .35, .35, .345 ), vec3( .22, .22, .225 ), hs( vec3( ri + cx * 7., floor( an ) + 40., rr ) ) ) * ( 1. - .68 * vg );`, map: 'gravel', maat: 1.3, mix: .35, nk: .6, ruw: .85 },
  platdak: { kl: `vec3 c = vec3( .43, .4, .365 ); c *= .8 + .45 * texture2D( ruis, vP.xz * .09 ).r;`, map: 'gravel', maat: 1.6, mix: .5, nk: .6, ruw: .95 },
  gevel: { kl: `vec3 c = diffuse; vec2 q = vec2( fract( m.x ), mod( m.y, 3.05 ) ), n = floor( vec2( m.x, m.y / 3.05 ) ); float h = hs( vec3( n, 4. ) ), aa = fwidth( m.y ) + .01, ax = fwidth( m.x ) + .003;
    c *= .94 + .1 * hs( vec3( floor( m.x / 64. ), 1., 2. ) ); c *= 1. - .16 * smoothstep( .1 + aa, .1 - aa, abs( q.y - .06 ) );
    vec2 e = vec2( abs( q.x - .5 ) - .235, abs( q.y - 1.72 ) - .74 ); float bi = ( 1. - smoothstep( - ax, ax, e.x ) ) * ( 1. - smoothstep( - aa, aa, e.y ) ), lj = ( 1. - smoothstep( - ax, ax, e.x - .022 ) ) * ( 1. - smoothstep( - aa, aa, e.y - .07 ) ); c = mix( c, vec3( .62, .6, .56 ), lj * .8 );
    vec3 gl = mix( vec3( .05, .06, .07 ), vec3( .12, .135, .15 ), smoothstep( 1., 2.4, q.y ) * .7 + .3 * h ); gl = mix( gl, vec3( .5, .47, .42 ), step( .62, h ) * .55 * step( abs( q.x - .5 ), .235 - .16 * fract( h * 7. ) ) ); gl *= 1. - .5 * smoothstep( 2.3, 2.46, q.y ); gl = mix( gl, vec3( .55 ), 1. - smoothstep( .008, .008 + ax, abs( q.x - .5 ) ) ); c = mix( c, gl, bi );
    raamGloed = vec3( 1., .62, .3 ) * bi * step( .66, hs( vec3( n, 8. ) ) ) * ( .16 + .3 * h ) * avond;`, ruw: .9 },
  oud: { kl: `vec2 mm = vec2( m.x * 3.2, m.y ); vec4 b = blokken( mm, .31, .55, .007 ); vec3 c = diffuse * ( .8 + .34 * b.y ); c *= 1. - .35 * b.x; vec2 q = vec2( fract( m.x ) - .5, mod( m.y, 3.6 ) ), n = floor( vec2( m.x, m.y / 3.6 ) ); float aa = fwidth( m.y ) + .01, h = hs( vec3( n, 4. ) ), x = q.x * 3.2, top = 2.35 + sqrt( max( 0., .25 - x * x ) ); float bi = ( 1. - smoothstep( .5 - aa, .5 + aa, abs( x ) ) ) * smoothstep( .95 - aa, .95 + aa, q.y ) * ( 1. - smoothstep( top - aa, top + aa, q.y ) ), lj = ( 1. - smoothstep( .66 - aa, .66 + aa, abs( x ) ) ) * smoothstep( .8 - aa, .8 + aa, q.y ) * ( 1. - smoothstep( 2.98 - aa, 2.98 + aa, q.y ) ); c = mix( c, diffuse * 1.18, lj * .8 ); vec3 gl = vec3( .045, .045, .05 ) * ( 1. + h ); gl = mix( gl, vec3( .16, .09, .05 ), 1. - smoothstep( .03, .03 + aa, min( abs( x ), min( abs( abs( x ) - .46 ), abs( q.y - 1.9 ) ) ) ) ); c = mix( c, gl, bi ); raamGloed = vec3( 1., .6, .27 ) * bi * smoothstep( .03, .03 + aa, min( abs( x ), min( abs( abs( x ) - .46 ), abs( q.y - 1.9 ) ) ) ) * ( .55 + .45 * smoothstep( 1., 2.6, q.y ) ) * step( .5, h ) * .26 * avond;`, map: 'kalk', maat: 1.9, mix: .3, nk: .5, ruw: .92, uvn: 1 },
  winkel: { kl: `vec2 q = vec2( fract( m.x ), m.y ); float h = hs( vec3( floor( m.x ), 3., 6. ) ), ax = fwidth( m.x ) + .003, aa = fwidth( m.y ) + .01; vec3 c = vec3( .33, .31, .29 ); float bi = smoothstep( .05 - ax, .05 + ax, q.x ) * ( 1. - smoothstep( .95 - ax, .95 + ax, q.x ) ) * smoothstep( .42 - aa, .42 + aa, q.y ) * ( 1. - smoothstep( 2.75 - aa, 2.75 + aa, q.y ) ); vec3 gl = mix( vec3( .05, .05, .05 ), vec3( .16, .15, .14 ), q.y / 3. ) + vec3( .1, .07, .05 ) * step( .5, hs( vec3( floor( m.x * 6. ), floor( m.y * 2.6 ), 2. ) ) ) * step( q.y, 1.9 ); gl = mix( gl, vec3( .25 ), 1. - smoothstep( .012, .012 + ax, abs( q.x - .5 ) ) ); c = mix( c, gl, bi ); vec3 bord = h < .3 ? vec3( .3, .07, .05 ) : h < .6 ? vec3( .5, .47, .4 ) : vec3( .07, .13, .16 ); c = mix( c, bord, smoothstep( 2.85 - aa, 2.85 + aa, q.y ) ); raamGloed = vec3( 1., .75, .5 ) * bi * step( .45, h ) * .55 * avond;`, ruw: .6 },
  luifel: { kl: `vec3 c = diffuse;`, ruw: .9 }, pleister: { kl: `vec3 c = diffuse;`, ruw: .92 },
  pan: { kl: `float r = m.y / .34, u = m.x / .23, ru = floor( r ); vec3 c = mix( vec3( .47, .19, .085 ), vec3( .33, .125, .06 ), hs( vec3( floor( u ), ru, 1. ) ) ); float aa = max( fwidth( u ), fwidth( r ) ), k = 1. - smoothstep( .2, 1.1, aa ); c *= 1. - k * ( .3 * ( .5 + .5 * cos( u * 6.2832 ) ) + .3 * smoothstep( .75, 1., fract( r ) ) );`, ruw: .85 },
  asfalt: { kl: `vec3 c = vec3( .115, .112, .11 );`, map: 'gravel', maat: 2.2, mix: .45, nk: .4, ruw: .95 }, tegel: { kl: `vec4 b = blokken( m, .4, .4, .006 ); vec3 c = vec3( .4, .375, .345 ) * ( .85 + .25 * b.y ); c *= 1. - .4 * b.x;`, map: 'gravel', maat: 1.6, mix: .35, nk: .4, ruw: .9 },
  gras: { kl: `vec3 c = vec3( .115, .15, .05 );`, map: 'gras', maat: 2.4, mix: .75, nk: .9, ruw: 1 }, schors: { kl: `vec3 c = vec3( .16, .115, .08 );`, map: 'schors', maat: .9, mix: .8, nk: 1, ruw: 1 },
  verf: { binnen: 1, kl: `vec3 c = diffuse; c *= 1. + .025 * ( texture2D( ruis, m * 1.7 ).r - .5 );`, ruw: .93 },
  steen: { binnen: 1, kl: `vec4 b = blokken( m, .36, .78, .004 ); vec3 c = mix( vec3( .6, .49, .395 ), vec3( .51, .42, .345 ), b.y ); c = mix( c, vec3( .66, .56, .46 ), step( .72, b.z ) * .7 ); c *= .93 + .14 * b.z; float nabij = 1. - smoothstep( .008, .05, max( fwidth( m.x ), fwidth( m.y ) ) ), kr = texture2D( ruis, m * 1.9 ).r, kf = texture2D( ruis, m * 7.3 ).g, fy = fract( m.y / .36 ); c *= mix( vec3( 1.035, 1., .958 ), vec3( .968, 1., 1.035 ), b.z ); c *= .91 + .12 * kr + .085 * kf * nabij; c *= 1. - .17 * nabij * ( 1. - smoothstep( .0, .03, b.w ) ); c *= 1. + nabij * ( .075 * smoothstep( .9, .985, fy ) - .06 * ( 1. - smoothstep( .015, .1, fy ) ) ); c *= 1. - .42 * b.x;`, map: 'kalk', maat: 1.9, mix: .5, nk: .9, ruw: .8 },
  parket: { binnen: 1, kl: `vec3 c = vec3( .36, .215, .12 );`, map: 'parket', maat: 2.6, mix: .85, nk: .5, ruw: .36 },
  tegelvloer: { binnen: 1, kl: `vec2 t = m / .9, f = abs( fract( t ) - .5 ); float aa = max( fwidth( t.x ), fwidth( t.y ) ) + .0005, rd = .5 - max( f.x, f.y ), hk = 1. - f.x - f.y; vec3 c = vec3( .62, .56, .48 ) * ( .93 + .12 * hs( vec3( floor( t ), 2. ) ) ); c = mix( c, vec3( .2, .115, .075 ), 1. - smoothstep( .14 - aa, .14 + aa, hk ) ); c *= 1. - .35 * ( 1. - smoothstep( .003, .003 + aa, rd ) );`, map: 'marmerwit', maat: 1.7, mix: .8, ruw: .24 },
  marmer: { binnen: 1, kl: `vec3 c = vec3( .7, .66, .6 );`, map: 'marmerwit', maat: 1.1, mix: .9, ruw: .16 },
  stof: { binnen: 1, kl: `vec3 c = diffuse; vec2 w = m * 330.; float aa = fwidth( w.x ) + fwidth( w.y ); c *= 1. + .16 * sin( w.x ) * sin( w.y ) * ( 1. - smoothstep( 1., 4., aa ) ); c *= 1. + .14 * ( texture2D( ruis, m * 2.3 ).g - .5 );`, ruw: 1, rand: .22 },
  linnen: { binnen: 1, kl: `vec3 c = diffuse; c *= 1. + .05 * ( texture2D( ruis, m * 3.1 ).g - .5 );`, ruw: 1, rand: .1 },
  noot: { binnen: 1, kl: `vec3 c = diffuse;`, map: 'hout', maat: .95, mix: .7, nk: .35, ruw: .55 },
  koper: { binnen: 1, kl: `vec3 c = vec3( .6, .43, .23 );`, ruw: .32, metaal: 1 },
  lak: { binnen: 1, kl: `vec3 c = diffuse;`, ruw: .3 }, porselein: { binnen: 1, kl: `vec3 c = vec3( .78, .755, .7 );`, ruw: .16 }, fles: { binnen: 1, kl: `vec3 c = mix( vec3( .02, .045, .02 ), vec3( .16, .055, .02 ), step( .5, hs( vec3( floor( vP.x * 6. ), floor( vP.z * 6. ), 1. ) ) ) );`, ruw: .1 },
  glasw: { binnen: 1, kl: `vec3 c = vec3( .8 );`, ruw: .04, glas: 1 }, kap: { binnen: 1, kl: `vec3 c = vec3( .78, .68, .52 );`, ruw: .95, gloed: 1.5, dubbel: 1 },
  kelim: { binnen: 1, kl: `vec2 N = vec2( 96., 108. ), q = floor( vMeterN * N ), e = min( q, N - 1. - q ); float k = min( e.x, e.y ), lang = e.x < e.y ? q.y : q.x; vec3 R = vec3( .29, .062, .035 ), C = vec3( .6, .5, .36 ), B = vec3( .045, .06, .085 ), O = vec3( .45, .24, .07 ), c = R; float tri = abs( mod( lang, 12. ) - 5.5 );
    if ( k < 2. ) c = B; else if ( k < 4. ) c = C; else if ( k < 13. ) { c = tri < ( k - 4. ) * .75 ? O : B; if ( tri < ( k - 7. ) * .75 ) c = C; } else if ( k < 15. ) c = C; else { vec2 p = mod( q - vec2( 15., 15. ), vec2( 33., 39. ) ) - vec2( 16., 19. ); float d = floor( abs( p.x ) / 2. ) * 2. + floor( abs( p.y ) / 2. ) * 1.7; c = d < 5. ? C : d < 9. ? B : d < 14. ? O : d < 18. ? B : d < 21. ? C : R; if ( d > 28. && d < 32. ) c = O; }
    c *= .82 + .3 * hs( vec3( q, 3. ) ); c *= .9 + .2 * hs( vec3( q.y, 7., 1. ) );`, ruw: 1, rand: .12 },
  kunst: { binnen: 1, kl: `vec2 q = vMeterN; float r1 = .62 - 1.05 * abs( q.x - .56 ) + .05 * sin( q.x * 23. ) + .02 * sin( q.x * 61. ), r2 = .3 + .07 * sin( q.x * 6. + 1. ) + .02 * sin( q.x * 31. ), r3 = .15 + .05 * sin( q.x * 4. + 3. ); vec3 c = mix( vec3( .62, .42, .27 ), vec3( .5, .53, .52 ), q.y ); if ( q.y < r1 ) c = mix( vec3( .2, .2, .21 ), vec3( .68, .64, .58 ), smoothstep( .33, .5, q.y + .05 * sin( q.x * 47. ) ) ); if ( q.y < r2 ) c = vec3( .27, .16, .09 ); if ( q.y < r3 ) c = vec3( .11, .085, .06 ); c *= .9 + .2 * texture2D( ruis, q * 2. ).r;`, ruw: .8 }
};
SOORT.kalksteen = { ...SOORT.oud, kl: SOORT.oud.kl.replace('top = 2.35 + sqrt( max( 0., .25 - x * x ) )', 'top = 2.6') };
SOORT.blind = { ...SOORT.oud, kl: `vec2 mm = vec2( m.x * 3.2, m.y ); vec4 b = blokken( mm, .31, .55, .007 ); vec3 c = diffuse * ( .8 + .34 * b.y ); c *= 1. - .35 * b.x;` };
SOORT.muurblok = { kl: `vec4 b = blokken( m, .42, .88, .005 ); vec3 c = diffuse * ( .84 + .26 * b.y ); c *= 1. - .32 * b.x;`, map: 'kalk', maat: 1.9, mix: .3, nk: .5, ruw: .92 };
SOORT.ruwbouw = { kl: `vec2 q = vec2( fract( m.x ), mod( m.y, 3.05 ) ); float aa = fwidth( m.y ) + .01, ax = fwidth( m.x ) + .003; vec3 c = diffuse * ( .92 + .1 * hs( vec3( floor( m.x * .5 ), floor( m.y / 3.05 ), 3. ) ) ); c *= 1. - .25 * smoothstep( .12 + aa, .12 - aa, abs( q.y - .1 ) ); float bi = smoothstep( .14 - ax, .14 + ax, q.x ) * ( 1. - smoothstep( .86 - ax, .86 + ax, q.x ) ) * smoothstep( .45 - aa, .45 + aa, q.y ) * ( 1. - smoothstep( 2.7 - aa, 2.7 + aa, q.y ) ); c = mix( c, vec3( .06, .058, .055 ), bi );`, ruw: .95 };
SOORT.rolluik = { kl: `float f = fwidth( m.y * 70. ); vec3 c = diffuse * ( .86 + .14 * sin( m.y * 70. ) * ( 1. - smoothstep( 1., 3., f ) ) );`, ruw: .6 };
SOORT.lak = { kl: `vec3 c = diffuse;`, ruw: .32 };
SOORT.spiegel = { kl: `vec2 q = vec2( fract( m.x * 2. ), mod( m.y, 3.05 ) ); float aa = fwidth( m.y ) + .01, ax = fwidth( m.x * 2. ) + .003, h = hs( vec3( floor( m.x * 2. ), floor( m.y / 3.05 ), 5. ) ); float bi = smoothstep( .05 - ax, .05 + ax, q.x ) * ( 1. - smoothstep( .95 - ax, .95 + ax, q.x ) ) * smoothstep( .7 - aa, .7 + aa, q.y ) * ( 1. - smoothstep( 2.75 - aa, 2.75 + aa, q.y ) ); vec3 c = diffuse, gl = mix( vec3( .05, .075, .11 ), vec3( .19, .26, .33 ), smoothstep( .7, 2.75, q.y ) * .6 + .3 * h ); c = mix( c, gl, bi ); raamGloed = vec3( 1., .78, .52 ) * bi * step( .55, h ) * .22 * avond;`, ruw: .5 };
SOORT.lijstverf = SOORT.verf; // sierlijst op de muur: houdt in de lichtberekening geen licht tegen
const GEM = { kalk: [.79, .72, .62], gravel: [.46, .37, .26], kassei: [.29, .27, .25], hout: [.42, .27, .16], parket: [.298, .166, .073], marmerwit: [.902, .895, .885], gras: [.132, .238, .021], schors: [.239, .189, .143] };
export function maakStof(vol) {
  const [naam, hex] = vol.split('#'), s = SOORT[naam], m = new T.MeshStandardMaterial({ color: hex ? '#' + hex : 0xffffff, transparent: !!s.glas, opacity: s.glas ? .2 : 1, depthWrite: !s.glas, side: s.dubbel ? T.DoubleSide : T.FrontSide, roughness: s.ruw, metalness: s.metaal || 0, map: s.map ? tex(s.map + '-kleur.jpg', s.maat, true) : null, normalMap: s.map && !s.map.startsWith('marmer') ? tex(s.map + '-normaal.jpg', s.maat) : null }); if (s.map) m.normalScale.setScalar(s.nk || 1); m.name = naam; m.shadowSide = T.DoubleSide;
  m.onBeforeCompile = p => {
    Object.assign(p.uniforms, U);
    p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 licht; attribute vec2 meter; varying vec4 vL; varying vec2 vM, vMeterN; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = licht; vM = meter; vMeterN = meter; vP = position;');
    p.fragmentShader = p.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vL; varying vec2 vM, vMeterN; varying vec3 vP; vec3 raamGloed = vec3( 0. ); uniform float avond, lampen; uniform vec3 hemelKl, zonKl, lampKl, mist; uniform sampler2D ruis;\n${STEEN}`)
      .replace('#include <map_fragment>', /* glsl */`{ vec2 m = vM; ${s.kl}
        ${s.map ? `vec3 tx = texture2D( map, vMapUv ).rgb / vec3( ${GEM[s.map].map(v => v.toFixed(3))} ); c *= mix( vec3( 1. ), tx, ${s.mix.toFixed(2)} );` : ''}
        ${s.binnen ? '' : `float vk = texture2D( ruis, ( vP.xz + vP.y * vec2( .7, -.4 ) ) * .045 ).r - .5, vf = texture2D( ruis, ( vP.zx + vP.yy ) * .31 ).g - .5; c *= 1. + .26 * vk + .12 * vf;`}
        ${['licht', 'ruw', 'lagen'].includes(naam) ? 'c *= mix( .8, 1., smoothstep( .3, 1.5, vP.y + vk * .8 ) );' : ''}
        diffuseColor.rgb = max( c, 0. ); }`)
      .replace('#include <lights_fragment_maps>', /* glsl */`
        vec4 L4 = vL * vL; float hm = L4.x; vec3 zacht = hemelKl * hm + zonKl * L4.y + lampKl * ( L4.z * 9. + L4.w * 2. ) * lampen; irradiance += PI * zacht;
        ${s.rand ? `{ float fr = pow( 1. - saturate( dot( geometryNormal, geometryViewDir ) ), 3. ); irradiance += PI * zacht * fr * ${s.rand.toFixed(2)} * 3.; }` : ''}
        #ifdef USE_ENVMAP
          radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * ${s.binnen ? '.85' : 'mix( .08, 1., hm )'};
        #endif`)
      .replace('#include <emissivemap_fragment>', s.gloed ? `totalEmissiveRadiance += vec3( 1., ${naam === 'kap' ? '.6, .28' : '.78, .5'} ) * ${s.gloed.toFixed(1)} * lampen;` : 'totalEmissiveRadiance += raamGloed;')
      .replace('#include <opaque_fragment>', s.binnen ? '#include <opaque_fragment>' : `#include <opaque_fragment>\n{ float r = length( vP.xz ), v = smoothstep( ${s.ver ? '66., 138.' : '74., 140.'}, r ); gl_FragColor.rgb = mix( gl_FragColor.rgb, mist, v ); }`);
  };
  m.customProgramCacheKey = () => naam; return m;
}

export function maakGlas() {
  return new T.ShaderMaterial({ uniforms: U, vertexShader: /* glsl */`attribute vec2 uvr; attribute vec4 ruit; attribute float hemel; varying vec2 vU; varying vec4 vR; varying vec3 vP, vN; varying float vH; void main() { vU = uvr; vR = ruit; vH = hemel; vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4( position, 1. ); }`,
    fragmentShader: /* glsl */`varying vec2 vU; varying vec4 vR; varying vec3 vP, vN; varying float vH; uniform vec3 hemelKl, zonKl, zonR; uniform sampler2D ruis; ${LUCHT}
      float hs( float n ) { return fract( sin( n * 91.17 ) * 43758.5453 ); }
      void main() {
        vec3 v = normalize( vP - cameraPosition ), n = normalize( vN ), t = normalize( vec3( n.z, 0., - n.x ) ), d = vec3( dot( v, t ), v.y, dot( v, n ) ); if ( d.z > -.02 ) d.z = -.02;
        float b = vR.x, h = vR.y, z = vR.z, aan = vR.w, D = 3.6 + 1.6 * hs( z ), m = 1.1; vec3 lo = vec3( - m, -.55, - D ), hi = vec3( b + m, h + .5, 0. ), o = vec3( vU, 0. );
        vec3 q = ( mix( lo, hi, step( 0., d ) ) - o ) / d; float s = min( q.x, min( q.y, q.z ) ); vec3 p = o + d * s;
        vec3 kl, wand = mix( vec3( .55, .43, .31 ), vec3( .5, .45, .38 ), hs( z + 3. ) ), nw;
        if ( s == q.y ) { if ( d.y > 0. ) { kl = vec3( .62, .55, .46 ); nw = vec3( 0., -1., 0. ); } else { kl = vec3( .2, .115, .065 ); nw = vec3( 0., 1., 0. ); } }
        else if ( s == q.z ) { kl = wand; nw = vec3( 0., 0., 1. ); float px = b * ( .3 + .4 * hs( z + 1. ) ), py = h * .55; vec2 e = abs( p.xy - vec2( px, py ) ) - vec2( .55, .4 ); float r = max( e.x, e.y ); kl = mix( kl, vec3( .1, .06, .035 ), step( r, .0 ) ); kl = mix( kl, mix( vec3( .22, .2, .17 ), vec3( .34, .25, .16 ), hs( z + 9. ) ), step( r, -.06 ) ); kl *= p.y < .35 ? .72 : 1.; }
        else { kl = wand * .92; nw = vec3( - sign( d.x ), 0., 0. ); }
        vec3 lp = vec3( b * .5, h + .1, - D * .5 ), lv = lp - p; float ll = dot( lv, lv ); vec3 lk = vec3( 1., .52, .185 ) * ( .35 + 1.5 * max( .15, dot( nw, normalize( lv ) ) ) / ( .7 + ll * .32 ) );
        vec3 dag = ( hemelKl * .55 + vec3( .1, .085, .06 ) ) * vH * exp( p.z * .4 ) * 1.5, bin = kl * ( dag * ( 1. - avond ) + lk * avond * aan * 1.9 );
        { vec3 c = lp - vec3( 0., .16, 0. ) - o; float k = dot( c, d ) / dot( d, d ), a = length( c - d * k ); if ( k < s ) bin += vec3( 1., .74, .42 ) * smoothstep( .15, .09, a ) * mix( .05, 2.6 * aan, avond ); }
        { float k = -.16 / d.z; vec2 g = vU + d.xy * k; float br = b * ( .13 + .1 * hs( z + 5. ) ), r = min( g.x, b - g.x ), rand = br * ( 1. - .28 * smoothstep( .0, h, h - g.y ) ), pl = .5 + .5 * sin( g.x * 52. + 2. * sin( g.y * 1.3 ) ); float a = 1. - smoothstep( rand, rand + .015, r ); vec3 st = mix( vec3( .56, .5, .42 ), vec3( .7, .64, .56 ), pl ) * ( .55 + .45 * pl ); bin = mix( bin, st * ( ( hemelKl * .7 + zonKl * .02 ) * vH * ( 1. - avond ) + vec3( 1., .5, .18 ) * avond * aan * .8 ), a ); }
        vec2 g = texture2D( ruis, vU * .13 + z ).rg - .5; vec3 nn = normalize( n + t * g.x * .012 + vec3( 0., g.y * .012, 0. ) ), r = reflect( v, nn ); float f = .05 + .95 * pow( 1. - max( 0., - dot( v, nn ) ), 5. ); f = min( 1., f * 1.7 + .04 );
        vec3 om = mix( vec3( .3, .27, .24 ), vec3( .035, .035, .05 ), avond ), sp = mix( om, lucht( normalize( vec3( r.x, max( r.y, .03 ), r.z ) ), 2. ), smoothstep( -.02, .2, r.y ) ) * mix( .25, 1., vH );
        gl_FragColor = vec4( mix( bin, sp, f ), 1. );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}

const KAART = /* glsl */`attribute vec4 plek; attribute vec4 soort; attribute vec4 zij; varying vec2 vU; varying vec3 vN, vP; varying vec3 vL;
  vec4 kaart() { float c = cos( soort.z ), s = sin( soort.z ); vec2 q = mat2( c, s, - s, c ) * position.xy * plek.w; vP = plek.xyz; vN = normalize( zij.xyz ); vL = vec3( soort.y, soort.w, zij.w ); float k = soort.x; vU = ( position.xy + .5 ) * .5 + vec2( mod( k, 2. ) * .5, k < 1.5 ? .5 : 0. ); vec4 p = viewMatrix * vec4( plek.xyz, 1. ); p.xy += q; return p; }`;
export function maakBlad() {
  const kaart = laadt.load('texturen/takken.png'); kaart.colorSpace = T.SRGBColorSpace; kaart.anisotropy = 4; const u = { ...U, kaart: { value: kaart } };
  const m = new T.ShaderMaterial({ uniforms: u, alphaToCoverage: true, vertexShader: KAART + 'void main() { gl_Position = projectionMatrix * kaart(); }', fragmentShader: /* glsl */`uniform sampler2D kaart; uniform vec3 hemelKl, zonKl, lampKl, zonR; uniform float lampen; varying vec2 vU; varying vec3 vN, vP, vL;
      void main() { vec4 c = texture2D( kaart, vU ); float a = ( c.a - .4 ) / max( fwidth( c.a ), .0001 ) + .5; if ( a < .05 ) discard; vec3 n = normalize( vN ); vec3 l = hemelKl * vL.y * 1.1 + zonKl * ( max( 0., dot( n, zonR ) ) * .3 + .05 ) * vL.y + lampKl * vL.z * lampen * .8;
        gl_FragColor = vec4( mix( vec3( dot( c.rgb, vec3( .3, .55, .15 ) ) ), c.rgb, .62 ) * vec3( .98, .84, .78 ) * vL.x * l, clamp( a, 0., 1. ) );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const diep = new T.ShaderMaterial({ uniforms: u, vertexShader: KAART + 'void main() { gl_Position = projectionMatrix * kaart(); }', fragmentShader: `uniform sampler2D kaart; varying vec2 vU; void main() { if ( texture2D( kaart, vU ).a < .4 ) discard; gl_FragColor = vec4( 1. ); }` }); return { m, diep };
}
export function maakLucht() { return new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( position, 1. ); gl_Position = p.xyww; }', fragmentShader: `varying vec3 d; ${LUCHT} void main() { gl_FragColor = vec4( lucht( normalize( d ), 0. ), 1. );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }); }
