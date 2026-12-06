const saved = JSON.parse(localStorage.getItem("calendar-state") || "{}");

const reset = document.querySelector(".reset");

reset.addEventListener("click", () => {
    localStorage.removeItem("calendar-state");
    window.location.reload();
})




document.querySelectorAll(".calendar-item").forEach((item) => {
    const door = item.querySelector(".door");
    const state = saved[item.dataset.id];

    if (state) {
        item.classList.toggle("opened", state.opened);

        const decos = item.querySelectorAll(".deco");
        const decoStates = state.decos ?? [state];

        decoStates.forEach((decoState, index) => {
            const deco = decos[index];
            const angle = decoState.angle ?? 0;
            if (!deco) return;

            deco.style.left = `${decoState.left}px`;
            deco.style.top = `${decoState.top}px`;
            deco.style.width = `${decoState.width}px`;
            deco.style.height = `${decoState.height}px`;
            deco.dataset.angle = angle;
            deco.style.transform = `rotate(${angle}deg)`;
        });
    }

    door.addEventListener("click", () => {
        item.classList.toggle("opened");
        saveState(item);
    });
});

function saveState(item) {
    saved[item.dataset.id] = {
        opened: item.classList.contains("opened"),
        decos: [...item.querySelectorAll(".deco")].map((deco) => ({
            left: deco.offsetLeft,
            top: deco.offsetTop,
            width: deco.offsetWidth,
            height: deco.offsetHeight,
            angle: Number(deco.dataset.angle || 0)
        }))
    };

    localStorage.setItem("calendar-state", JSON.stringify(saved));
}


// -------------------------------------------------------------- //

document.querySelectorAll(".deco-image").forEach((decoImage) => {
    let startX = 0;
    let startY = 0;
    const deco = decoImage.parentElement;

    decoImage.addEventListener("mousedown", (event) => {
        startX = event.clientX;
        startY = event.clientY;

        document.addEventListener("mousemove", mouseMove);
        document.addEventListener("mouseup", mouseUp, { once: true });
    });

    function mouseMove(event) {
        const changeX = event.clientX - startX;
        const changeY = event.clientY - startY;

        deco.style.left = `${deco.offsetLeft + changeX}px`;
        deco.style.top = `${deco.offsetTop + changeY}px`;
        decoImage.style.cursor = "grabbing";

        startX = event.clientX;
        startY = event.clientY;
    }

    function mouseUp() {
        document.removeEventListener("mousemove", mouseMove);
        decoImage.style.cursor = "grab";
        saveState(deco.closest(".calendar-item"));
    }
});

// -------------------------------------------------------------- //

document.querySelectorAll(".resize").forEach((resize) => {
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;
    const deco = resize.parentElement;

    resize.addEventListener("mousedown", (event) => {
        event.preventDefault();
        
        startX = event.clientX;
        startY = event.clientY;
        startWidth = deco.offsetWidth;
        startHeight = deco.offsetHeight;

        document.addEventListener("mousemove", mouseMove);
        document.addEventListener("mouseup", mouseUp, { once: true });
    });

    function mouseMove(event) {
            const changeX = event.clientX - startX;
            const changeY = event.clientY - startY;
            const aspectRatio = startWidth / startHeight;

            const widthFromX = startWidth + changeX;
            const heightFromY = startHeight + changeY;

            const newWidth = Math.max(
                10,
                Math.abs(changeX) >= Math.abs(changeY) * aspectRatio
                    ? widthFromX
                    : heightFromY * aspectRatio
            );

            deco.style.width = `${newWidth}px`;
            deco.style.height = `${newWidth / aspectRatio}px`;
    }

    function mouseUp() {
        document.removeEventListener("mousemove", mouseMove);
        saveState(deco.closest(".calendar-item"));
    }
});

// -------------------------------------------------------------- //

document.querySelectorAll(".rotate").forEach((rotate) => {
    const deco = rotate.parentElement;
    let startPointerAngle = 0;
    let startRotation = 0;

    function pointerAngle(event) {
        const rect = deco.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        return Math.atan2(
            event.clientY - centerY,
            event.clientX - centerX
        ) * 180 / Math.PI;
    }

    rotate.addEventListener("mousedown", (event) => {
        event.preventDefault();

        startPointerAngle = pointerAngle(event);
        startRotation = Number(deco.dataset.angle || 0);

        document.addEventListener("mousemove", mouseMove);
        document.addEventListener("mouseup", mouseUp, { once: true });
    });

    function mouseMove(event) {
        const angle = startRotation + pointerAngle(event) - startPointerAngle;
        deco.dataset.angle = angle;
        deco.style.transform = `rotate(${angle}deg)`;
    }

    function mouseUp() {
        document.removeEventListener("mousemove", mouseMove);
        saveState(deco.closest(".calendar-item"));
    }
});