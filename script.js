let frameCounter = 0;

function createFrame() {
  frameCounter++;
  return `
    <div class="frame-card" id="frame-${frameCounter}">
      <div class="frame-header">
        Frame ${frameCounter}
        <button onclick="removeFrame(${frameCounter})" class="remove-btn">×</button>
      </div>

      <div class="frame-visual" onclick="document.getElementById('file-${frameCounter}').click()">
        <input type="file" id="file-${frameCounter}" accept="image/*" onchange="previewImage(${frameCounter}, this)">
        <div class="upload-text">
          <div class="upload-icon">📷</div>
          <div>Click to add visual<br><small>Image, sketch, or reference</small></div>
        </div>
      </div>

      <div class="frame-content">
        <div class="content-grid">
          <div class="content-field">
            <label>Scene Description</label>
            <textarea name="scene-description" placeholder="Describe what happens in this scene..."></textarea>
          </div>
          <div class="content-field">
            <label>Voiceover/Dialogue</label>
            <textarea name="voiceover" placeholder="What is said or heard..."></textarea>
          </div>
        </div>

        <div class="content-grid">
          <div class="content-field">
            <label>Camera Angle</label>
            <input type="text" name="camera-angle" placeholder="e.g., Close-up, Wide shot, POV">
          </div>
          <div class="content-field">
            <label>Motion/Animation</label>
            <input type="text" name="motion" placeholder="e.g., Pan left, Zoom in, Static">
          </div>
        </div>

        <div class="content-grid">
          <div class="content-field">
            <label>Text/Graphics</label>
            <input type="text" name="graphics" placeholder="On-screen text, logos, graphics...">
          </div>
          <div class="content-field">
            <label>Music/SFX</label>
            <input type="text" name="music" placeholder="Background music, sound effects...">
          </div>
        </div>

        <div class="content-grid">
          <div class="content-field">
            <label>Timing (seconds)</label>
            <input type="number" name="timing" placeholder="0" min="0" step="0.5" onchange="updateTiming(${frameCounter}, this.value)">
            <span class="timing-badge" id="timing-${frameCounter}">0:00</span>
          </div>
          <div class="content-field">
            <label>Priority Level</label>
            <select name="priority"class="select">
              <option>Must Have</option>
              <option>Nice to Have</option>
              <option>Optional</option>
            </select>
          </div>
        </div>

        <div class="content-field full-width">
          <label>Production Notes</label>
          <textarea name="notes" placeholder="Special requirements, props needed, location notes..."></textarea>
        </div>
      </div>
    </div>`;
}

function addFrame() {
  const grid = document.getElementById("storyboardGrid");
  const frameHTML = createFrame();
  grid.insertAdjacentHTML("beforeend", frameHTML);
}

function removeFrame(id) {
  const frame = document.getElementById(`frame-${id}`);
  if (frame && confirm("Remove this frame?")) {
    frame.remove();
  }
}

function previewImage(frameId, input) {
  const file = input.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const frameVisual = input.closest(".frame-visual");
    const existingUploadText = frameVisual.querySelector(".upload-text");
    if (existingUploadText) existingUploadText.remove();

    let img = frameVisual.querySelector("img");
    if (!img) {
      img = document.createElement("img");
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "cover";
      frameVisual.appendChild(img);
    }
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function updateTiming(id, value) {
  const badge = document.getElementById(`timing-${id}`);
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, '0');
  badge.textContent = `${minutes}:${seconds}`;
}

async function exportFramesToPDF() {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();

  const projectName = document.getElementById("projectName").value;
  const clientName = document.getElementById("clientName").value;
  const duration = document.getElementById("duration").value;
  const createdBy = document.getElementById("createdBy").value;

  const frames = document.querySelectorAll(".frame-card");

  // Step 1: Create a wrapper that includes info and first frame
  const combinedWrapper = document.createElement("div");
  combinedWrapper.style.width = "1000px";
  combinedWrapper.style.padding = "20px";
  combinedWrapper.style.fontFamily = "Arial, sans-serif";
  combinedWrapper.style.background = "#fff";

  // Info HTML
  const infoHTML = `
    <div class="info-export" style="margin-bottom: 40px;">
      <h2 style="color:#007BFF; border-bottom:2px solid #007BFF; padding-bottom:10px;"> Project Information</h2>
      <p><strong>Project Name:</strong> ${projectName}</p>
      <p><strong>Client/Brand:</strong> ${clientName}</p>
      <p><strong>Video Duration:</strong> ${duration}</p>
      <p><strong>Created By:</strong> ${createdBy}</p>
    </div>
  `;

  // Clone first frame
  const firstFrameClone = frames[0].cloneNode(true);
 
  // Append both to wrapper
  combinedWrapper.innerHTML = infoHTML;
  combinedWrapper.appendChild(firstFrameClone);

  // Add to DOM for rendering
  document.body.appendChild(combinedWrapper);

  // Render combined wrapper
  const canvas = await html2canvas(combinedWrapper, { scale: 2 });
  const imgData = canvas.toDataURL("image/png");
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
  pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  document.body.removeChild(combinedWrapper);

  // Step 2: Add remaining frames to new pages
  for (let i = 1; i < frames.length; i++) {
    const frameClone = frames[i].cloneNode(true);
  frameClone.style.transform = "scale(0.7)";
  frameClone.style.transformOrigin = "top left";
  frameClone.style.width = "auto";
  frameClone.style.maxWidth = "800px";

    pdf.addPage();
    const canvas = await html2canvas(frames[i], { scale: 2 });
    const img = canvas.toDataURL("image/png");
    const height = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(img, "PNG", 0, 0, pdfWidth, height);
  }

  // Step 3: Save PDF
  pdf.save("storyboard.pdf");
}




async function exportToImage() {
  const frames = document.querySelectorAll(".frame-card");

  for (let i = 0; i < frames.length; i++) {
    const canvas = await html2canvas(frames[i], { scale: 2 });
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `frame-${i + 1}.png`;
    document.body.appendChild(link);  // Ensure it's in DOM for some browsers
    link.click();
    document.body.removeChild(link);

    // Optional: Delay between downloads (some browsers need this)
    await new Promise(res => setTimeout(res, 500));
  }
}

function saveTemplate() {
  const data = [];
  document.querySelectorAll('.frame-card').forEach((frame, index) => {
    data.push({
      sceneNumber: index + 1,
      description: frame.querySelector('[name="scene-description"]').value,
      dialogue: frame.querySelector('[name="voiceover"]').value,
      camera: frame.querySelector('[name="camera-angle"]').value,
      motion: frame.querySelector('[name="motion"]').value,
      graphics: frame.querySelector('[name="graphics"]').value,
      music: frame.querySelector('[name="music"]').value,
      timing: frame.querySelector('[name="timing"]').value,
      priority: frame.querySelector('[name="priority"]').value,
      notes: frame.querySelector('[name="notes"]').value,
    });
  });

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "storyboard-template.json";
  link.click();
}

window.onload = () => addFrame();

