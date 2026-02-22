import Route from 'route-parser'
import { buildResponse } from './helpers.mjs'

/**
 * Ghetto lightweight router
 * Because this lambda is a proxy integration for API Gateway and I want to provide a few endpoints
 */
export default class Router {
    event = null
    context = null
    callback = () => {}
    
    respond = () => {}
    error = () => {}

    path = ''
    method = ''

    _route = null
    urlParams = false
    urlQueries = {}

    constructor(event, context, callback) {
        this.path = event.path
        this.method = event.httpMethod

        this.event = event
        this.context = context
        
        this.respond = (statusCode, body) => {
            callback(null, buildResponse(statusCode, body))
        }
        
        // transform body to json
        if (this.method != 'GET' && this.event?.body) {
            try {
                this.event.body = JSON.parse(this.event.body)
            } catch (e) {}
        }
    }

    async route(method, routeTemplate, handler) {
        if (this.method != method) return () => {}

        this._route = new Route(routeTemplate)
        this.urlParams = this._route.match(this.path)
        if (this.urlParams == false) {
            return () => {}
        }
        
        // at this point route-parser matched
        try {
            return await handler(this.event, this.context, this.urlParams, this.respond)
        } catch (e) {
            this.respond(500, { message: e?.message ?? 'Internal server error.' })
            return
        }
    }
}