# Resa pittorica: pennellate (Kuwahara), grana litografica, bordo che sfuma
import cv2,numpy as np,glob,os,sys
only=sys.argv[1:];rng=np.random.default_rng(4)
def kuwa(im,r):
    f=im.astype(np.float32);g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32);k=(r+1,r+1)
    m=cv2.boxFilter(f,-1,k);v=cv2.boxFilter(g*g,-1,k)-cv2.boxFilter(g,-1,k)**2
    h=r//2;best=None
    for dx,dy in((-h,-h),(h,-h),(-h,h),(h,h)):
        M=np.float32([[1,0,dx],[0,1,dy]]);s=(im.shape[1],im.shape[0])
        mm=cv2.warpAffine(m,M,s,borderMode=cv2.BORDER_REFLECT);vv=cv2.warpAffine(v,M,s,borderMode=cv2.BORDER_REFLECT)
        if best is None:best,bv=mm,vv
        else:
            t=vv<bv;best=np.where(t[...,None],mm,best);bv=np.where(t,vv,bv)
    return cv2.GaussianBlur(best,(0,0),.9)
def noise(h,w,s,ax=1):
    n=rng.standard_normal((max(2,int(h/s)),max(2,int(w/(s*ax))))).astype(np.float32);return cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)
for p in sorted(glob.glob('raw/*.png')):
    k=os.path.basename(p)[:-4]
    if only and k not in only:continue
    im=cv2.imread(p);h,w=im.shape[:2]
    # tremolio della mano + tono spezzato
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);im=cv2.remap(im,xx+noise(h,w,34)*1.7,yy+noise(h,w,34)*1.7,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    t=noise(h,w,7,2.4)*3.2+noise(h,w,20)*3.4;im=np.clip(im+t[...,None]*np.array([.8,1,1.1],np.float32),0,255).astype(np.uint8)
    f=kuwa(im,7 if k[:2]!='bg' else 5)
    if k[0]=='c' or k[0]=='p':
        d=np.minimum.reduce([xx,w-xx,yy,h-yy])/(w*.09);a=np.clip(d,0,1);a=a*a*(3-2*a);f=f*(.62+.38*a[...,None])+np.array([205,218,232],np.float32)*(.38*(1-a[...,None]))
    if k[0]=='c' and k not in('c16','c30','c38'):
        q=np.clip((yy/h-.8)/.14,0,1);q=(q*q*(3-2*q)*.6)[...,None];f=f*(1-q)+np.array([200,222,240],np.float32)*q
    if k[:2]!='bg':f=cv2.resize(f,(w//2,h//2),interpolation=cv2.INTER_AREA)
    h,w=f.shape[:2];f+=(rng.standard_normal((h,w,1))*4.2).astype(np.float32)
    # inchiostri caldi
    f=np.clip((f-128)*1.06+130+np.array([-5,0,4],np.float32),0,255).astype(np.uint8)
    if k[0]=='p':f=f[0:420+60,0:420];f=cv2.resize(f[40:460,0:420],(260,260),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'../art/{k}.webp',f,[cv2.IMWRITE_WEBP_QUALITY,80 if k[:2]!='bg' else 72])
