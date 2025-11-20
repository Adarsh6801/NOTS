


const { getOneDocument, insertDocument } = require('../../Model/dbQuery')
const city = require('../../Schema/city.schema')
const settings = require('../../Schema/settings.schema')

const getGeneralSettings = async (req, res) => {
    let data = {}
    try {
        const getSettings = await getOneDocument(settings, { alias: 'general' })
        // settings.findOne({ alias: 'general' })

        if (getSettings && getSettings.status == 1) {

            data.status = 1
            data.message = "general settings retrived"
            data.result = getSettings.result


            res.send(data)


        } else {
            data.status = 0
            data.message = "something went wrong"


            res.send(data)
        }

    } catch (bug) {
        data.status = 0
        data.message = "something went wrong"
        res.send(data)
        console.error("error found in general gettings", bug)

    }




}

const addCity = async (req, res) => {

    try {

        const { cityName, cityImage } = req.body

        let citySlug = cityName.toLowerCase().replace(/ /g, "_")
        // let cityJson = JSON.parse(cities)
        // console.log("cityJson", cities)
        // if (cities && cities.length > 0) {

        //     for (let i = 0; i < cities.length; i++) {

        //         let citySlug = cities[i].cityName.trim().toLowerCase().replace(/ /g, '_')

        //         cities[i].citySlug = citySlug
        //         // console.log(cities[i])

        //     }
        // }

        let cityData = {
            cityName,
            cityImage,
            citySlug
        }

        let addCity = await insertDocument(city, cityData)
        res.send({ message: "citty added successflly" })


    } catch (bug) {

        console.error("bug found in add city api", bug)
    }

}


module.exports = {
    getGeneralSettings,
    addCity
}