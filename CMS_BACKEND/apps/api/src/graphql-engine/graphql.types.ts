import { Field, GraphQLISODateTime, ID, Int, ObjectType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class DynamicGraphQLRecord {
  @Field(() => ID)
  id!: string;

  @Field({ nullable: true })
  status?: string;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;

  @Field(() => GraphQLJSON)
  data!: Record<string, unknown>;

  @Field(() => GraphQLJSON)
  relations!: Record<string, unknown>;
}

@ObjectType()
export class DynamicGraphQLPageMeta {
  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  limit!: number;

  @Field(() => Int)
  total!: number;
}

@ObjectType()
export class DynamicGraphQLCollection {
  @Field(() => [DynamicGraphQLRecord])
  items!: DynamicGraphQLRecord[];

  @Field(() => DynamicGraphQLPageMeta)
  meta!: DynamicGraphQLPageMeta;

  @Field(() => [String])
  selectedFields!: string[];

  @Field(() => [String])
  includedRelations!: string[];
}

