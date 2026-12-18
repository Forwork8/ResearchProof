// @vitest-environment jsdom
import React from 'react';
import {test,expect} from 'vitest';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {Renderer} from '@openuidev/react-lang';
import {library,EvidenceContext} from '../src/library';
import {compilePlan,examples,localPlan,Review} from '../src/evidence';
test('actual OpenUI renderer mounts composed panels and enables human review',async()=>{
 function Fixture(){const [reviews,setReviews]=React.useState<Record<string,Review>>({});return <EvidenceContext.Provider value={{sources:examples,reviews,review:(id,v)=>setReviews(o=>({...o,[id]:v})),show:()=>{}}}><Renderer library={library} response={compilePlan(localPlan('Compare AI agent defenses'))} isStreaming={false}/></EvidenceContext.Provider>}
 render(<Fixture/>);
 expect(await screen.findByText('Compare evidence')).toBeTruthy();
 expect(await screen.findByText('Evidence library')).toBeTruthy();
 expect(await screen.findByText('Instruction boundary')).toBeTruthy();
 expect(await screen.findByText('Local PDF instruction audit')).toBeTruthy();
 const picker=screen.getAllByLabelText('Review S1')[0];fireEvent.change(picker,{target:{value:'supports'}});
 expect((picker as HTMLSelectElement).value).toBe('supports');expect(screen.getAllByText('Supports claim').length).toBeGreaterThan(0);
 cleanup();
});
