// Estúdio de fotografia de produto, só para gerar o mapa de ambiente (PMREM).
// O que fica refletido no vidro, no alumínio e no plástico brilhante vem daqui:
// sala quase preta, softbox de teto, faixas de recorte nas laterais e dois
// painéis nas cores da marca (azul e violeta) que deixam um filete colorido nas bordas.
import * as THREE from 'three';

// borda suave de softbox (difusor): centro uniforme, queda nas bordas
function softboxTexture() {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = Math.abs(x / (S - 1) * 2 - 1), v = Math.abs(y / (S - 1) * 2 - 1);
      const d = Math.pow(Math.pow(u, 6) + Math.pow(v, 6), 1 / 6); // superelipse
      const k = Math.max(0, Math.min(1, (1 - d) / 0.22));
      const val = Math.round(255 * k * k * (3 - 2 * k));
      const i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = val;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c); // linear: a intensidade vem da cor do material
}

export function studioEnvironment() {
  const scene = new THREE.Scene();
  const soft = softboxTexture();

  const room = new THREE.Mesh(
    new THREE.BoxGeometry(26, 15, 26),
    new THREE.MeshBasicMaterial({ color: 0x0b0c0f, side: THREE.BackSide })
  );
  room.position.y = 3;
  scene.add(room);
  // chão um pouco mais claro que as paredes: o "horizonte" nas superfícies polidas
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ color: 0x17181c }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4.4;
  scene.add(floor);

  const panel = (w, h, color, intensity, pos, target = [0, 0, 0]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(...target);
    scene.add(m);
    return m;
  };
  panel(10, 5.5, 0xffffff, 3.4, [0, 7.2, 0.8]); // softbox de teto
  panel(1.8, 10, 0xfff4e8, 6.5, [-8, 2.4, 3.6], [0, 1.5, 0]); // faixa principal (esquerda, à frente)
  panel(1.3, 10, 0xe8f1ff, 5.5, [8, 2.2, -3.8], [0, 1.5, 0]); // recorte (direita, atrás)
  panel(14, 1.6, 0xffffff, 1.2, [0, -0.6, 9.5]); // rebatedor baixo, de frente
  panel(1.2, 7, 0xffffff, 1.4, [3.5, 1.5, 9], [0, 1, 0]); // filete frontal: brilho vertical no vidro das telas
  panel(16, 6.5, 0xffffff, 1.2, [0, 3.2, -11]); // softbox de fundo: dá corpo ao metal visto de trás
  panel(24, 24, 0xffffff, 0.12, [0, 10.3, 0]); // teto rebatendo pouca luz: metal virado para cima nunca fica preto chapado
  panel(5, 7, 0x2f6bff, 1.5, [-7, 2.2, -8]); // azul da marca (discreto: só um filete nas bordas)
  panel(4.5, 6.5, 0x9b5cff, 1.1, [7.6, 1.6, 5.2]); // violeta da marca
  panel(3, 2, 0x2fe07a, 0.4, [-2, -2.8, -9]); // um toque de verde, baixo
  return scene;
}
