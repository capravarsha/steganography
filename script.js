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

  const char = document.getElementById("charInput").value;
  if (char.length !== 1) {
    alert("Enter exactly one character.");
    return;
  }

  let imgData = ctx.getImageData(0, 0, 128, 128);
  let data = imgData.data;
  let charCode = char.charCodeAt(0) ^ key; // Encrypt

  for (let i = 0; i < 8; i++) {
    let bit = (charCode >> (7 - i)) & 1;
    data[i * 4] = (data[i * 4] & 0xFE) | bit; // Store in R channel's LSB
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

  let imgData = ctx.getImageData(0, 0, 128, 128);
  let data = imgData.data;
  let charCode = 0;

  for (let i = 0; i < 8; i++) {
    let bit = data[i * 4] & 1;
    charCode = (charCode << 1) | bit;
  }

  charCode ^= key; // Decrypt
  let char = String.fromCharCode(charCode);
  document.getElementById("output").innerText = `🔓 Hidden Character: ${char}`;
}
