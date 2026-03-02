class CountryInfoApp{
    constructor(){
        this.apiBaseUrl= 'https://restcountries.com/v3.1';
        this.init();
    }

    init(){
        this.countryInput = document.getElementById('country-input');
        this.searchBtn = document.getElementById('search-btn');
        this.loadingSpinner = document.getElementById('loading-spinner');
        this.errorMessage = document.getElementById('error-message');
        this.countryInfo = document.getElementById('country-info');
        this.borderingCountries = document.getElementById('bordering-countries');

       

        this.searchBtn.addEventListener('click', () => this.handleSearch());

        this.countryInput.addEventListener('keypress', (e) => {
            if (e.key === "Enter") this.handleSearch();
        }); 
    }

    async handleSearch(){
        const countryName = this.countryInput.value.trim();
        if(!countryName){
            this.showError('Please enter a country name');
            return;
        }

        await this.searchCountry(countryName);
    }

    async searchCountry(countryName){
        try{
            this.showLoading();
            this.hideError();
            this.clearResults();
            
            const response = await fetch(`${this.apiBaseUrl}/name/${countryName }?fullText=true`);

            if(!response.ok){
                if(response.status === 404){
                    throw new Error(`Country "${countryName}" not found. Please check spelling and try again`);
                } else {
                    throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
                }
            }

            const data = await response.json();

            if(!data || data.length === 0){
                throw new Error(`No country data found`);
            }

            const country = data[0];

            this.displaycountryInfo(country);

            if (country.borders && country.borders.length > 0){
                await this.fetchBorderingCountries(country.borders);
            } else {
                this.displayBorderingCountries([]);
            }
            
        } catch (error){
            this.showError(error.message);
        } finally{
            this.hideLoading();
        }
    }

    displaycountryInfo(country){
        const capital = country.capital ? country.capital[0] : 'N/A';

        this.countryInfo.innerHTML =
        `<h2>${country.name.common}</h2>
        <p><strong>Capital:</strong> ${capital}</p>
        <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
        <p><strong>Region:</strong> ${country.region}</p>
        <img src="${country.flags.svg}" alt="${country.name.common} flag">`;
    }

    async fetchBorderingCountries(borderCodes){
        try{
            this.borderingCountries.innerHTML = `
            <h3>Bordering Countries</h3>
            <div class="border-loading">Loading neighbouring countries...</div>`;

           
            const borderPromises = borderCodes.map(code =>
                fetch(`${this.apiBaseUrl}/alpha/${code}`)
                    .then(res => res.json())
            );
            
            const borderCountries = await Promise.all(borderPromises);

            this.displayBorderingCountries(borderCountries);

        } catch (error){
            this.borderingCountries.innerHTML = `
            <h3>Bordering Countries</h3>
            <p class="error-message">
                Failed to load bordering countries: ${error.message}
            </p>`;
        }
    }

    displayBorderingCountries(borderCountries){

        if(!borderCountries || borderCountries.length === 0){
            this.borderingCountries.innerHTML = `
            <h3>Bordering Countries</h3>
            <p>This country has no land borders</p>`;
            return;
        }

       
        const borderCountriesHTML = borderCountries.map(country => {

            const countryData = Array.isArray(country) ? country[0] : country;

            return `
            <div class="border-country"
                 onclick="window.app.searchCountry('${countryData.name.common}')">
                <img src="${countryData.flags.png}" 
                     alt="${countryData.name.common} flag">
                <p>${countryData.name.common}</p>
            </div>`;
        }).join('');

        this.borderingCountries.innerHTML = `
        <h3>Bordering Countries</h3>
        <div class="border-list">
            ${borderCountriesHTML}
        </div>`;
    }
    
    showLoading(){
        this.loadingSpinner.classList.remove("hidden");
        this.hideError();
        this.loadingSpinner.style.display ='block';
        this.searchBtn.disabled = true;
        this.countryInput.disabled = true;
    }

    hideLoading(){
        this.loadingSpinner.classList.add("hidden");
        this.loadingSpinner.style.display ='none';
        this.searchBtn.disabled = false;
        this.countryInput.disabled = false;
    }

    
    showError(message){
        this.errorMessage.textContent = message;
        this.errorMessage.style.display = 'block';

        setTimeout(()=> {
            this.hideError();
        }, 5000 );
    }

    hideError(){
        this.errorMessage.textContent = '';
        this.errorMessage.style.display = 'none';
    }

    clearResults(){
        this.countryInfo.innerHTML = '';
        this.borderingCountries.innerHTML = '';
    }
}

document.addEventListener('DOMContentLoaded', ()=> {
    window.app = new CountryInfoApp();
});