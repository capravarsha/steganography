const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let imageLoaded = false;
let key = 0b10101010; // XOR key

document.getElementById("imgInput").addEventListener("change", function (e) {
  const reader = new FileReader();
  reader.onload = function (event) {
    const img = new Image();
    img.onload = function () {
      canvas.width = 128;
      canvas.height = 128;
      ctx.drawImage(img, 0, 0, 128, 128);
      imageLoaded = true;
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(e.target.files[0]);
});

function encrypt() {
  if (!imageLoaded) {
    alert("Please upload an image first.");
    return;
  }

  const message = document.getElementById("charInput").value;
  if (!message || message.length === 0) {
    alert("Enter a message to hide.");
    return;
  }

  const maxLength = 2047;
  if (message.length > maxLength) {
    alert("Message too long. Max characters: " + maxLength);
    return;
  }

  const imgData = ctx.getImageData(0, 0, 128, 128);
  const data = imgData.data;

  const bits = [];

  // Step 1: Store message length (16 bits)
  const len = message.length;
  for (let i = 15; i >= 0; i--) {
    bits.push((len >> i) & 1);
  }

  // Step 2: Encode each character (XOR + 8 bits)
  for (let ch of message) {
    let code = ch.charCodeAt(0) ^ key;
    for (let i = 7; i >= 0; i--) {
      bits.push((code >> i) & 1);
    }
  }

  // Step 3: Hide bits into Red channel LSBs
  if (bits.length > data.length / 4) {
    alert("Image too small to hide message!");
    return;
  }

  for (let i = 0; i < bits.length; i++) {
    data[i * 4] = (data[i * 4] & 0xFE) | bits[i];
  }

  ctx.putImageData(imgData, 0, 0);

  const link = document.getElementById("downloadLink");
  link.href = canvas.toDataURL("image/png");
  link.style.display = "inline-block";
  link.innerText = "📥 Download Stego Image";
}

function decrypt() {
  if (!imageLoaded) {
    alert("Please upload an image first.");
    return;
  }

  const imgData = ctx.getImageData(0, 0, 128, 128);
  const data = imgData.data;

  // Step 1: Read message length (16 bits)
  let msgLen = 0;
  for (let i = 0; i < 16; i++) {
    let bit = data[i * 4] & 1;
    msgLen = (msgLen << 1) | bit;
  }

  // Step 2: Extract message bits
  let msg = "";
  for (let i = 0; i < msgLen; i++) {
    let code = 0;
    for (let j = 0; j < 8; j++) {
      let bit = data[(16 + i * 8 + j) * 4] & 1;
      code = (code << 1) | bit;
    }
    code ^= key;
    msg += String.fromCharCode(code);
  }

  document.getElementById("output").innerText = `🔓 Hidden Message: ${msg}`;
}
