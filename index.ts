import { App, Stack } from 'aws-cdk-lib'
import {
	Cors,
	LambdaIntegration,
	MethodResponse,
	RestApi,
} from 'aws-cdk-lib/aws-apigateway'
import { AttributeType, Table } from 'aws-cdk-lib/aws-dynamodb'
import { Code, Runtime } from 'aws-cdk-lib/aws-lambda'
import { Bucket, HttpMethods } from 'aws-cdk-lib/aws-s3'
import { Effect, Policy, PolicyStatement } from 'aws-cdk-lib/aws-iam'
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs'
import { join } from 'path'
import { randomUUID } from 'crypto'

export class ClientPortal extends Stack {
	constructor(scope: App, id: string) {
		super(scope, id)

		let allowedOrigins: string[] = []

		/**
		 * S3 Buckets
		 */
		const s3bucket = new Bucket(this, 's3-folder-sharing-bucket', {
			bucketName: 's3-folder-sharing-bucket',
			cors: [
				{
					allowedOrigins,
					allowedMethods: [
						HttpMethods.DELETE,
						HttpMethods.HEAD,
						HttpMethods.POST,
						HttpMethods.PUT,
						HttpMethods.GET,
					],
					allowedHeaders: ['*'],
					exposedHeaders: [],
				},
			],
		})

		/**
		 * DynamoDB
		 */
		const folderSharingTable = new Table(this, 's3-folder-sharing-table', {
			tableName: 's3-folder-sharing',
			partitionKey: { name: 'id', type: AttributeType.STRING },
		})
		folderSharingTable.addGlobalSecondaryIndex({
			indexName: 'entityGroupId-index',
			partitionKey: { name: 'entityGroupId', type: AttributeType.STRING },
		})

		/**
		 * Lambda
		 */
		const folderSharingFn = new NodejsFunction(this, 's3-folder-sharing', {
			runtime: Runtime.NODEJS_22_X,
			handler: 'index.handler',
			code: Code.fromAsset(join(__dirname, './sharedFolders/src')),
			functionName: 's3-folder-sharing',
			description: `S3 Folder Sharing function`,
			bundling: {
				nodeModules: [
					'@aws-sdk/client-dynamodb',
					'@aws-sdk/util-dynamodb',
					'@aws-sdk/client-s3',
					'@aws-sdk/s3-request-presigner',
					'route-parser',
					'lodash',
				],
			},
			environment: {
				TABLE_NAME: folderSharingTable.tableName,
				BUCKET_NAME: s3bucket.bucketName,
			},
		})
		const folderSharingLambdaIntegration = new LambdaIntegration(
			folderSharingFn,
			{
				proxy: true,
				requestParameters: {
					'integration.request.path.proxy': 'method.request.path.proxy',
				},
			},
		)
		folderSharingFn.role!.attachInlinePolicy(
			new Policy(this, 'shared-folders-s3-and-dynamo-access', {
				statements: [
					new PolicyStatement({
						effect: Effect.ALLOW,
						resources: [
							folderSharingTable.tableArn,
							folderSharingTable.tableArn + '/index/*',
						],
						actions: ['dynamodb:GetItem', 'dynamodb:Query'],
					}),
					new PolicyStatement({
						effect: Effect.ALLOW,
						resources: [s3bucket.bucketArn + '/*', s3bucket.bucketArn],
						actions: [
							's3:PutObject',
							's3:ListBucket',
							's3:GetObject',
							's3:GetObjectVersion',
							's3:DeleteObject',
						],
					}),
				],
			}),
		)

		/**
		 * API Gateway
		 */
		const restApi = new RestApi(this, 's3-folder-sharing-api', {
			restApiName: 's3-folder-sharing-api',
			description: `S3 Folder Sharing REST API`,
			defaultCorsPreflightOptions: {
				allowOrigins: Cors.ALL_ORIGINS,
				allowMethods: Cors.ALL_METHODS,
			},
			binaryMediaTypes: [
				'application/vnd.ms-excel',
				'multipart/form-data',
				'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
				'application/vnd.*',
				'application/octet-stream',
				'application/pdf',
				'image/*',
				'text/plain',
			],
		})
		// Create api key
		let apiKeyId = `s3-folder-sharing-api-key`
		const apiKey = restApi.addApiKey(apiKeyId, {
			apiKeyName: apiKeyId,
			value: randomUUID(),
		})
		// Create usage plan
		const usagePlanId = `s3-folder-sharing-usage-plan`
		const usagePlan = restApi.addUsagePlan(usagePlanId, {
			name: usagePlanId,
			throttle: {
				burstLimit: 50,
				rateLimit: 20,
			},
		})
		usagePlan.addApiKey(apiKey)

		const sharedFolders = restApi.root
			.addResource('sharedFolders')
			.addResource('{proxy+}')

		/**
		 * Dependencies & integrations
		 */
		const baseMethodResponses: MethodResponse[] = [
			{
				statusCode: '200',
			},
			{
				statusCode: '400',
			},
			{
				statusCode: '404',
			},
			{
				statusCode: '500',
			},
		]
		// Lambda proxy - /sharedFolders/{proxy+}
		sharedFolders.addMethod('ANY', folderSharingLambdaIntegration, {
			apiKeyRequired: true,
			requestParameters: {
				'method.request.path.proxy': true,
			},
			methodResponses: baseMethodResponses,
		})
	}
}
