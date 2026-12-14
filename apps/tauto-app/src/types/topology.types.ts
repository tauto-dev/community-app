/**
 * Topology Types
 * Types for the workspace overview topology canvas (GET /api/v1/topology),
 * generated from the tenant API contract.
 */

import type { components } from '@/types/generated/tenant';

type Tenant = components['schemas'];

export type TopologyHost = Tenant['TopologyHost'];
export type TopologyInventory = Tenant['TopologyInventory'];
export type TopologyPlay = Tenant['TopologyPlay'];
export type TopologyRun = Tenant['TopologyRun'];
export type TopologyEdge = Tenant['TopologyEdge'];
export type TopologyResponse = Tenant['TopologyOut'];
export type TopologyWorkflow = Tenant['TopologyWorkflow'];
