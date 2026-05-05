
import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Upload, Download, RotateCcw } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import "./style.css";

function App() {
  const proofRef = useRef(null);
  const [productImage, setProductImage] = useState(null);
  const [logoImage, setLogoImage] = useState(null);
  const [data, setData] = useState({
    orderNo: "AGV-2026-001", date: new Date().toISOString().slice(0, 10), version: "V1",
    article: "MO6159", productName: "Daugkartinis maišelis", quantity: "600 vnt.",
    colour: "Natural", size: "38 x 42 cm", material: "Cotton",
    printPosition: "FRONT", printSize: "300 mm x 61 mm",
    printTechnique: "Screen print / UV / Graviravimas", printColour: "Black 6 C",
    scale: "1:1", detailsCheck: "OK"
  });
  const [logoStyle, setLogoStyle] = useState({ x: 43, y: 36, w: 22, rotate: 0 });
  const [areaStyle] = useState({ x: 39, y: 33, w: 31, h: 11, rotate: 0 });

  function readFile(e, setter) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(reader.result);
    reader.readAsDataURL(file);
  }

  function update(key, value) { setData(prev => ({ ...prev, [key]: value })); }

  async function exportPdf() {
    const canvas = await html2canvas(proofRef.current, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
    const img = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    pdf.addImage(img, "PNG", 0, 0, 297, 210);
    pdf.save(`${data.orderNo || "AGRAVA"}_maketo_patvirtinimas.pdf`);
  }

  function reset() { setLogoStyle({ x: 43, y: 36, w: 22, rotate: 0 }); }

  return (
    <div className="app">
      <aside className="panel">
        <h1>AGRAVA proof generator</h1>
        <p>Įkelk produkto foto, logotipą, suvesk parametrus ir eksportuok PDF.</p>
        <label className="upload"><b><Upload size={16}/> Produkto foto</b><span>PNG/JPG, geriausia su švariu fonu</span><input type="file" accept="image/*" onChange={(e) => readFile(e, setProductImage)} /></label>
        <label className="upload"><b><Upload size={16}/> Logotipas / spauda</b><span>Geriausia PNG su skaidriu fonu</span><input type="file" accept="image/*" onChange={(e) => readFile(e, setLogoImage)} /></label>

        <div className="grid">
          {[["orderNo","Užsakymo Nr."],["date","Data"],["version","Versija"],["article","Kodas"],["productName","Produktas"],["quantity","Kiekis"],["colour","Spalva"],["size","Dydis"],["printPosition","Spaudos vieta"],["printSize","Spaudos dydis"],["printTechnique","Technologija"],["printColour","PMS"]].map(([key,label]) => (
            <label key={key}><span>{label}</span><input value={data[key]} onChange={(e)=>update(key,e.target.value)} /></label>
          ))}
        </div>

        <div className="sliders">
          <b>Logotipo pozicija</b>
          {[["x",0,80],["y",0,70],["w",5,55],["rotate",-45,45]].map(([k,min,max]) => (
            <label key={k}>{k}: {logoStyle[k]}<input type="range" min={min} max={max} value={logoStyle[k]} onChange={(e)=>setLogoStyle({...logoStyle,[k]:Number(e.target.value)})}/></label>
          ))}
        </div>

        <div className="actions"><button onClick={exportPdf}><Download size={16}/> Generuoti PDF</button><button className="secondary" onClick={reset}><RotateCcw size={16}/> Reset</button></div>
      </aside>

      <main className="preview">
        <section ref={proofRef} className="proof">
          <header className="proof-header">
            <div className="brand"><div className="logoText">AG<span>R</span>AVA</div><div className="tagline">REKLAMINĖ ATRIBUTIKA • VERSLO DOVANOS • GAMYBA</div></div>
            <div className="title"><h2>MAKETO PATVIRTINIMAS</h2><h3>ARTWORK APPROVAL</h3></div>
            <div className="meta"><Info title="ORDER NO." value={data.orderNo}/><Info title="DATE" value={data.date}/><Info title="VERSION" value={data.version}/></div>
          </header>

          <div className="content">
            <div className="left">
              <div className="product-card">
                <div className="thumb">{productImage ? <img src={productImage}/> : "PRODUKTO FOTO"}</div>
                <div><Section title="PRODUKTAS" sub="PRODUCT"/><Rows rows={[["Article",data.article],["Product",data.productName],["Quantity",data.quantity],["Colour",data.colour],["Size",data.size],["Material",data.material]]}/></div>
              </div>
              <hr/><Section title="SPAUDOS INFORMACIJA" sub="PRINTING INFORMATION"/>
              <Rows rows={[["Position",data.printPosition],["Print size",data.printSize],["Technique",data.printTechnique],["PMS colour",data.printColour],["Scale",data.scale]]}/>
              <hr/><Section title="SMALL DETAILS CHECK" sub=""/><div className="ok"><span>✓</span><b>{data.detailsCheck}</b><em>Visos smulkios detalės įskaitomos.</em></div>
            </div>

            <div className="visual">
              <Section title="VIZUALIZACIJA" sub="VISUALISATION"/>
              <div className="visual-stage">
                {productImage ? <img className="main-product" src={productImage}/> : <div className="empty">ĮKELK PRODUKTO FOTO</div>}
                <div className="print-area" style={{left:`${areaStyle.x}%`,top:`${areaStyle.y}%`,width:`${areaStyle.w}%`,height:`${areaStyle.h}%`,transform:`rotate(${areaStyle.rotate}deg)`}}></div>
                {logoImage && <img className="placed-logo" src={logoImage} style={{left:`${logoStyle.x}%`,top:`${logoStyle.y}%`,width:`${logoStyle.w}%`,transform:`rotate(${logoStyle.rotate}deg)`}}/>}
                <div className="callout"><b>SPAUDOS ZONA</b><span>PRINT AREA</span><small>{data.printSize}</small></div>
                <div className="callout-line"></div>
                <div className="zoom">{productImage ? <img src={productImage}/> : "ZOOM"}{logoImage && <img className="zoom-logo" src={logoImage}/>}</div>
              </div>
            </div>
          </div>

          <footer className="approval">
            <div className="warning"><b>SVARBU / IMPORTANT</b><p>Patvirtinus šį maketą, gamyba vykdoma pagal pateiktą vizualizaciją. Už teksto, spalvų, dydžių ir kitų elementų teisingumą atsako užsakovas.</p></div>
            <div><b>PATVIRTINIMAS</b><Check text="Patvirtinu maketą be pastabų"/><Check text="Patvirtinu su pastabomis"/></div>
            <div><b>PASTABOS</b><Line/><Line/><Line/></div>
            <div><b>VARDAS</b><Line/><b>PARAŠAS</b><Line/><b>DATA</b><Line/></div>
          </footer>

          <div className="proof-bottom"><b>AGRAVA, UAB</b><span>Raudondvario pl. 162, Kaunas</span><span>info@agrava.lt</span><span>www.agrava.lt</span></div>
        </section>
      </main>
    </div>
  );
}

function Info({title,value}){return <div><b>{title}</b><span>{value}</span></div>}
function Section({title,sub}){return <h4>{title} <span>/ {sub}</span></h4>}
function Rows({rows}){return <div className="rows">{rows.map(([a,b])=><div key={a}><b>{a}</b><span>{b}</span></div>)}</div>}
function Check({text}){return <p className="check"><i></i>{text}</p>}
function Line(){return <div className="line"></div>}

createRoot(document.getElementById("root")).render(<App />);
