import { S3Client, GetObjectCommand, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand, CopyObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { buildStructure, isSuccess } from '../util/helpers.mjs'
import { join } from '../util/string-utils.mjs'

export class S3 {
    bucketName = ""
    client = null
    
    constructor (config = {}) {
        this.bucketName = process.env.BUCKET_NAME
        this.client = new S3Client(config)
    }

    isSuccessfulResponse(response) {
        return isSuccess(response)
    }
    
    async getObject(key) {
        const command = new GetObjectCommand({ Bucket: this.bucketName, Key: key })
        const result = await this.client.send(command)
        return result
    }
    
    async deleteObject(key) {
        const command = new DeleteObjectCommand({ Bucket: this.bucketName, Key: key })
        const result = await this.client.send(command)
        return result
    }

    async putObject(key) {
        const command = new PutObjectCommand({ Bucket: this.bucketName, Key: key })
        return await this.client.send(command)
    }

    async copyObject(source, destination, cut = false) {
        const CopySource = join('/', this.bucketName, source)
        let metadata, metadataDirective
        if (cut) {
            const { Metadata: oldMetadata } = await this.getObject(source)
            metadata = cut ? { ...oldMetadata, 'previous-key': source } : {}
            metadataDirective = cut ? 'REPLACE' : 'COPY'
        }
        const command = new CopyObjectCommand({ Bucket: this.bucketName, Key: destination, CopySource, Metadata: metadata, MetadataDirective: metadataDirective })
        return await this.client.send(command)
    }

    async createPutURL(key, expiresIn) {
        if (!key || key.endsWith('/_metadata')) throw new Error('Invalid object name')
        const command = new PutObjectCommand({ Bucket: this.bucketName, Key: key })
        return getSignedUrl(this.client, command, { expiresIn })
    }

    async createGetURL(key, expiresIn) {
        if (!key || key.endsWith('/_metadata')) throw new Error('Invalid object name')
        const command = new GetObjectCommand({ Bucket: this.bucketName, Key: key })
        return getSignedUrl(this.client, command, { expiresIn })
    }
    async createHeadURL(key, expiresIn) {
        const command = new HeadObjectCommand({ Bucket: this.bucketName, Key: key })
        return getSignedUrl(this.client, command, { expiresIn })
    }
    
    async listObjects(key) {
        const command = new ListObjectsV2Command({ Bucket: this.bucketName, Prefix: key })
        const result = await this.client.send(command)
        return result
    }
    
    async mapObjects(key) {
        const list = await this.listObjects(key)
        if (!list?.Contents) return {}
        return buildStructure(list.Contents, key)
    }
}