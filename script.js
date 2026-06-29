document.addEventListener("click", handleImageCardClick)
document.body.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.tagName === "INPUT") {
        let rawURL = event.target.value
        getValidatedUrl(event).then((url) => {
            let card = addImageCard(url)
            card.dataset.url = rawURL
        })
        localStorage.setItem(rawURL, "")
        event.target.value = ""
    }
})
document.addEventListener("DOMContentLoaded", syncLocalStorageToGallery)

const getImagePromise = (url) => {
    return fetch(url, {method: "GET"})
}

function syncLocalStorageToGallery() {
    for (let i = 0; i < localStorage.length; i++) {
        let rawUrl = localStorage.key(i)
        let description = localStorage.getItem(rawUrl)
        getImagePromise(rawUrl).then((response) => {
            return response.blob()
        }).then((blob) => {
            let url = URL.createObjectURL(blob)
            let card = addImageCard(url, description)
            card.dataset.url = rawUrl
        })
    }
}

let frontCardDiv = (url) => {
    console.log("LOCAL:url", url)
    let card = document.createElement("div")
    card.classList.add("card-front")
    deleteButton = document.createElement("button")
    deleteButton.setAttribute("name", "deleteButton")
    deleteButton.classList.add("common-button")
    deleteButton.style.top = "-8px"
    deleteButton.style.right = "-8px"
    deleteButton.style.backgroundImage = "url(assets/icons/remove.png)"
    card.style.backgroundImage = `url(${url})`
    card.appendChild(deleteButton)
    return card
}

let backCardDiv = (description) => {
    let card = document.createElement("div")
    card.classList.add("card-back")
    saveButton = document.createElement("button")
    saveButton.setAttribute("name", "saveButton")
    saveButton.classList.add("common-button")
    saveButton.style.top = "-8px"
    saveButton.style.left = "-8px"
    saveButton.style.backgroundImage = "url(assets/icons/save.png)"
    card.appendChild(saveButton)
    flipButton = document.createElement("button")
    flipButton.setAttribute("name", "flipButton")
    flipButton.classList.add("common-button")
    flipButton.style.top = "-8px"
    flipButton.style.right = "-8px"
    flipButton.style.backgroundImage = "url(assets/icons/repeat.png)"
    card.appendChild(flipButton)
    textArea = document.createElement("textarea")
    textArea.placeholder = "Enter image description..."
    textArea.value = description
    card.appendChild(textArea)

    return card
}

function getVirtualCardDiv(url, description) {
    let cardDiv = document.createElement("div")
    cardDiv.classList.add("image-card")

    cardDiv.append(frontCardDiv(url))
    cardDiv.append(backCardDiv(description))
    return cardDiv
}

function addImageCard(url, description = "") {
    const galleryContainer = document.getElementsByClassName("gallery-container")[0]
    let cardDiv = getVirtualCardDiv(url, description)
    galleryContainer.appendChild(cardDiv)
    return cardDiv
}


function handleImageCardClick(event) {
    if (event.target.classList.contains("card-front")) {
        event.target.parentElement.style.transform = "rotateY(180deg)"
    }
    else if (event.target.classList.contains("common-button") ) {
        if (event.target.getAttribute("name") === "flipButton") {
            card = event.target.parentElement.parentElement
            card.style.transform = "rotateY(0deg)"
        }
        else if (event.target.getAttribute("name") === "deleteButton") {
            card = event.target.parentElement.parentElement
            url = card.dataset.url
            localStorage.removeItem(url)
            card.remove()
        }
        else if (event.target.getAttribute("name") === "saveButton") {
            card = event.target.parentElement.parentElement
            console.log(card.classList
            )
            console.log(card.dataset.url)
            textArea = event.target.parentElement.querySelector("textarea")
            url = card.dataset.url
            localStorage.setItem(url, textArea.value)
        }
        
    }
}

function getValidatedUrl(event) {
    url = getImagePromise(event.target.value).then((response) => {
        if (!(response.ok && response.headers.get("Content-Type").startsWith("image/"))) {
            alert("Invalid URL")
        }
        else {
            return response.blob()
        }
    }).then((blob) => {
        if (!!blob) {
            let url = URL.createObjectURL(blob)
            return url
        }
    }).catch((error) => {alert("Ooops! Something went wrong...", error)})
    return url
}